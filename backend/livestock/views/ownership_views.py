from django.db import IntegrityError, transaction
from django.db.models import Prefetch, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from livestock.models import Farmer, LivestockInventory, LivestockOwnershipTransfer
from production.models import AnimalDisposition
from livestock.serializer import LivestockOwnershipTransferSerializer
from smartlivestock.workflows import require_action, role_name, scope_reviewer_queryset, validate_review_transition
from users.models import Notification, User
from users.notification_views import create_notification, notify_role, notify_review_revision


def _auction_farmer_queryset():
    return Farmer.objects.select_related("user", "barangay").filter(
        user__account_status=User.AccountStatus.APPROVED,
        user__role__role_name="FARMER",
    )


def _format_animal_age(animal):
    age = animal.age_as_of(timezone.localdate())
    if not age:
        return ""
    years = age.get("years", 0)
    months = age.get("months", 0)
    if years > 0 and months > 0:
        return f"{years} yr{'s' if years > 1 else ''}, {months} mo{'s' if months > 1 else ''}"
    if years > 0:
        return f"{years} year{'s' if years > 1 else ''}"
    if months > 0:
        return f"{months} month{'s' if months > 1 else ''}"
    return "Under 1 month"


def _farmer_lookup_data(farmer):
    return {
        "id": farmer.pk,
        "name": farmer.user.get_full_name().strip() or farmer.user.username,
        "username": farmer.user.username,
        "email": farmer.user.email,
        "rsbsa_number": farmer.rsbsa_number,
        "address": farmer.address,
        "barangay": farmer.barangay.barangay_name,
    }


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ownership_transfer_farmer_list(request):
    """Auction staff can find approved Farmers by profile ID, name, username, email, or RSBSA number."""
    if role_name(request.user) != "AUCTION":
        return Response({"detail": "Only Auction staff can look up transfer sellers."}, status=status.HTTP_403_FORBIDDEN)
    search = request.query_params.get("search", "").strip()
    if len(search) < 2 and not search.isdigit():
        return Response([])
    filters = (
        Q(user__first_name__icontains=search)
        | Q(user__last_name__icontains=search)
        | Q(user__username__icontains=search)
        | Q(user__email__icontains=search)
        | Q(rsbsa_number__icontains=search)
    )
    if search.isdigit():
        filters |= Q(pk=int(search))
    farmers = _auction_farmer_queryset().filter(filters).order_by("user__last_name", "user__first_name")[:20]
    return Response([_farmer_lookup_data(farmer) for farmer in farmers])


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ownership_transfer_farmer_detail(request, farmer_id):
    """Resolve a scanned SL-FARMER profile QR to an approved Farmer account."""
    actor_role = role_name(request.user)
    if actor_role not in {"AUCTION", "SIBAT", "CBAT", "MAO", "ADMIN"}:
        return Response({"detail": "Only authorized staff can look up Farmer profiles."}, status=status.HTTP_403_FORBIDDEN)
    qs = scope_reviewer_queryset(_auction_farmer_queryset(), request.user, "barangay_id") if actor_role in {"SIBAT", "CBAT"} else _auction_farmer_queryset()
    farmer = qs.filter(pk=farmer_id).first()
    if farmer is None:
        return Response({"detail": "No approved Farmer profile matches this QR code."}, status=status.HTTP_404_NOT_FOUND)
    return Response(_farmer_lookup_data(farmer))


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def ownership_transfer_farmer_livestock(request, farmer_id):
    """Return only that approved Farmer's eligible individual animals for sale selection."""
    actor_role = role_name(request.user)
    if actor_role not in {"AUCTION", "SIBAT", "CBAT", "MAO", "ADMIN"}:
        return Response({"detail": "Only authorized staff can view Farmer livestock."}, status=status.HTTP_403_FORBIDDEN)
    qs = scope_reviewer_queryset(_auction_farmer_queryset(), request.user, "barangay_id") if actor_role in {"SIBAT", "CBAT"} else _auction_farmer_queryset()
    farmer = qs.filter(pk=farmer_id).first()
    if farmer is None:
        return Response({"detail": "No approved Farmer profile matches this ID."}, status=status.HTTP_404_NOT_FOUND)
    sale_intents = AnimalDisposition.objects.filter(
        intent=AnimalDisposition.IntentType.FOR_SALE,
    ).order_by("-created_at")
    animals = LivestockInventory.objects.filter(
        farmer=farmer,
        entry_type=LivestockInventory.EntryType.INDIVIDUAL,
        quantity=1,
        operational_status=LivestockInventory.OperationalStatus.ACTIVE,
    ).exclude(
        ownership_transfers__status__in=[
            LivestockOwnershipTransfer.Status.PENDING,
            LivestockOwnershipTransfer.Status.VERIFIED,
        ]
    ).select_related("livestock_type").prefetch_related(
        Prefetch("dispositions", queryset=sale_intents, to_attr="auction_sale_intents")
    ).order_by("livestock_type__name", "tag_number", "pk")
    return Response([{
        "id": animal.pk,
        "tag_number": animal.tag_number,
        "livestock_type_name": animal.livestock_type.name,
        "sex": animal.sex,
        "breed": animal.breed,
        "weight": str(animal.weight) if animal.weight is not None else None,
        "age": _format_animal_age(animal),
        "ownership_certificate_number": animal.ownership_certificate_number,
        "registration_status": animal.status,
        "transfer_eligible": animal.status == LivestockInventory.StatusType.APPROVED,
        "sale_intent": ({
            "target_date": animal.auction_sale_intents[0].target_date,
            "target_destination": animal.auction_sale_intents[0].target_destination,
            "notes": animal.auction_sale_intents[0].notes,
        } if animal.auction_sale_intents else None),
    } for animal in animals])


def _finalize_auction_transfer(transfer: LivestockOwnershipTransfer, actor: User) -> None:
    """Finalize an Auction-recorded ownership transfer immediately without requiring MAO approval."""
    now = timezone.now()
    if transfer.livestock_id:
        animal = LivestockInventory.objects.select_for_update().get(pk=transfer.livestock_id)
        if not transfer.original_certificate_number and animal.ownership_certificate_number:
            transfer.original_certificate_number = animal.ownership_certificate_number
        animal.operational_status = LivestockInventory.OperationalStatus.SOLD
        animal.operational_status_changed_at = now
        animal.batch = None
        animal.ownership_certificate_number = ""
        animal.ownership_certificate_recorded_by = None
        animal.ownership_certificate_recorded_at = None
        animal.save(update_fields=[
            "operational_status",
            "operational_status_changed_at",
            "batch",
            "ownership_certificate_number",
            "ownership_certificate_recorded_by",
            "ownership_certificate_recorded_at",
        ])

    transfer.status = LivestockOwnershipTransfer.Status.APPROVED
    transfer.reviewed_by = actor
    transfer.reviewed_at = now
    transfer.save(update_fields=[
        "original_certificate_number",
        "status",
        "reviewed_by",
        "reviewed_at",
    ])

    if transfer.livestock_id:
        for prereg in AnimalDisposition.objects.select_for_update().filter(
            livestock_id=transfer.livestock_id,
            livestock__farmer_id=transfer.previous_owner_id,
            intent="FOR_SALE",
            sale_transfer__isnull=True,
        ).exclude(registration_status="COMPLETED"):
            old_state = prereg.registration_status
            prereg.registration_status = "COMPLETED"
            prereg.sale_transfer = transfer
            prereg.workflow_history = [
                *(prereg.workflow_history or []),
                {
                    "from": old_state,
                    "to": "COMPLETED",
                    "by": actor.get_full_name() or actor.username,
                    "at": now.isoformat(),
                    "notes": f"Transfer {transfer.transfer_certificate_number} recorded by Auction",
                },
            ]
            prereg.save(update_fields=["registration_status", "sale_transfer", "workflow_history"])

    buyer_name = (
        transfer.new_owner.user.get_full_name().strip() or transfer.new_owner.user.username
        if transfer.new_owner_id else transfer.external_owner_name
    )
    notified_farmers = [transfer.previous_owner] if transfer.previous_owner_id else []
    if transfer.new_owner_id:
        notified_farmers.append(transfer.new_owner)
    animal_name = (
        transfer.livestock.tag_number or transfer.livestock.livestock_type.name
        if transfer.livestock_id else transfer.external_livestock_type
    )
    for farmer in notified_farmers:
        is_buyer = farmer.pk == transfer.new_owner_id
        create_notification(
            user=farmer.user,
            notification_type=Notification.NotificationType.GENERAL,
            title="Livestock Ownership Transfer Completed",
            message=(
                f"Auction recorded you as the new owner of {animal_name}. Register it in your inventory to receive your new COLC from MAO."
                if is_buyer else
                f"Ownership transfer for {animal_name} was completed at the Auction Market and marked SOLD in your inventory history. Buyer: {buyer_name}."
            ),
            link="/livestock-inventory" if is_buyer or not transfer.livestock_id else f"/livestock-inventory/{transfer.livestock_id}",
        )


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def ownership_transfer_list_create(request):
    """Auction staff encode and finalize certificates; farmers and reviewers read their own or scoped history."""
    if request.method == "POST":
        require_action(request.user, "ownership_transfers", "create")
        # Django's is_staff flag grants admin-site access; retain the assigned
        # business role when checking Auction-specific certificate operations.
        actor_role = role_name(request.user)
        livestock_ids = request.data.get("livestock_ids")
        if livestock_ids is not None:
            if actor_role != "AUCTION":
                raise ValidationError({"detail": "Only Auction staff can record multi-animal transfer certificates."})
            if not isinstance(livestock_ids, list) or not livestock_ids:
                raise ValidationError({"livestock_ids": "Add at least one animal to this certificate."})
            if len(livestock_ids) != len(set(map(str, livestock_ids))):
                raise ValidationError({"livestock_ids": "An animal can only appear once on a certificate submission."})

            shared_fields = {
                key: value for key, value in request.data.items()
                if key not in {"livestock_ids", "original_certificate_numbers", "animal_details"}
            }
            if not shared_fields.get("transfer_certificate_number") or not str(shared_fields.get("transfer_certificate_number", "")).strip():
                from smartlivestock.seed_tags import generate_unique_transfer_certificate_number
                shared_fields["transfer_certificate_number"] = generate_unique_transfer_certificate_number()
            animal_details = request.data.get("animal_details", {})
            if not isinstance(animal_details, dict):
                raise ValidationError({"animal_details": "Provide animal details keyed by animal ID."})
            trait_fields = {"sex_at_transfer", "age_at_transfer", "breed_at_transfer", "weight_at_transfer_kg", "animal_description", "municipality_brand", "owner_brand"}
            original_certificates = request.data.get("original_certificate_numbers", {})
            prepared = []
            # Validate every animal before saving any rows, so one invalid seller cannot leave a partial certificate.
            with transaction.atomic():
                for livestock_id in livestock_ids:
                    animal_data = {**shared_fields, "livestock": livestock_id}
                    details = animal_details.get(str(livestock_id), {})
                    if not isinstance(details, dict):
                        raise ValidationError({"animal_details": "Each animal's details must be an object."})
                    animal_data.update({key: value for key, value in details.items() if key in trait_fields})
                    if isinstance(original_certificates, dict):
                        animal_data["original_certificate_number"] = original_certificates.get(str(livestock_id), "")
                    serializer = LivestockOwnershipTransferSerializer(data=animal_data, context={"request": request})
                    serializer.is_valid(raise_exception=True)
                    prepared.append(serializer)

                seller_ids = {serializer.validated_data["livestock"].farmer_id for serializer in prepared}
                if len(seller_ids) != 1:
                    raise ValidationError({"livestock_ids": "A transfer certificate can include animals from only one registered seller."})

                transfers = [
                    serializer.save(
                        previous_owner=serializer.validated_data["livestock"].farmer,
                        created_by=request.user,
                    )
                    for serializer in prepared
                ]
                for transfer in transfers:
                    _finalize_auction_transfer(transfer, request.user)
            return Response(LivestockOwnershipTransferSerializer(transfers, many=True).data, status=status.HTTP_201_CREATED)

        serializer = LivestockOwnershipTransferSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        # Auction is the recorder, not a party to the sale: the selected animal identifies its seller.
        livestock = serializer.validated_data.get("livestock")
        farmer = livestock.farmer if actor_role == "AUCTION" and livestock else request.user.farmer_profile
        try:
            # Roll back a duplicate insert before handling it, including when
            # the caller is already inside a transaction.
            with transaction.atomic():
                transfer = serializer.save(previous_owner=farmer, created_by=request.user)
                _finalize_auction_transfer(transfer, request.user)
        except IntegrityError as exc:
            raise ValidationError({"detail": "This animal already has a pending transfer."}) from exc
        return Response(LivestockOwnershipTransferSerializer(transfer).data, status=status.HTTP_201_CREATED)

    user = request.user
    if role_name(user) == "FARMER":
        farmer = getattr(user, "farmer_profile", None)
        records = LivestockOwnershipTransfer.objects.none() if farmer is None else LivestockOwnershipTransfer.objects.filter(
            Q(previous_owner=farmer) | Q(new_owner=farmer)
        )
    elif role_name(user) == "AUCTION":
        require_action(user, "ownership_transfers", "read_own")
        records = LivestockOwnershipTransfer.objects.filter(created_by=user)
    else:
        require_action(user, "ownership_transfers", "read_all")
        records = scope_reviewer_queryset(LivestockOwnershipTransfer.objects.all(), user)
    records = records.select_related(
        "livestock__livestock_type",
        "previous_owner__user",
        "previous_owner__barangay",
        "new_owner__user",
        "new_owner__barangay",
        "reviewed_by",
    )
    # Sales dashboards request seller-side approved events, not purchases.
    if role_name(user) == "FARMER" and request.query_params.get("direction") == "outgoing":
        records = records.filter(previous_owner__user=user)
    if role_name(user) == "FARMER" and request.query_params.get("direction") == "incoming":
        records = records.filter(new_owner__user=user)
        if request.query_params.get("unregistered") == "true":
            records = records.filter(buyer_registration__isnull=True)
    if request.query_params.get("status"):
        records = records.filter(status=request.query_params["status"])
    if request.query_params.get("species"):
        records = records.filter(livestock__livestock_type__name__iexact=request.query_params["species"])
    return Response(LivestockOwnershipTransferSerializer(records, many=True).data)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def ownership_transfer_detail(request, pk):
    user = request.user
    qs = LivestockOwnershipTransfer.objects.select_for_update(of=("self",)).select_related(
        "livestock__livestock_type",
        "previous_owner__user",
        "previous_owner__barangay",
        "new_owner__user",
        "new_owner__barangay",
    )
    if role_name(user) == "FARMER":
        farmer = getattr(user, "farmer_profile", None)
        qs = qs.filter(Q(previous_owner=farmer) | Q(new_owner=farmer)) if farmer else qs.none()
    elif role_name(user) == "AUCTION":
        require_action(user, "ownership_transfers", "read_own")
        qs = qs.filter(created_by=user)
    else:
        require_action(user, "ownership_transfers", "read_all")
        qs = scope_reviewer_queryset(qs, user)
    transfer = get_object_or_404(qs, pk=pk)
    if request.method == "GET":
        return Response(LivestockOwnershipTransferSerializer(transfer, context={"request": request}).data)
    if role_name(user) not in {"FARMER", "AUCTION"} or transfer.created_by_id != user.pk or transfer.status != LivestockOwnershipTransfer.Status.SUBJECT_TO_REVISION:
        return Response({"detail": "Only the submitting Farmer or Auction Officer can correct a returned transfer request."}, status=status.HTTP_403_FORBIDDEN)
    serializer = LivestockOwnershipTransferSerializer(transfer, data=request.data, partial=True, context={"request": request})
    serializer.is_valid(raise_exception=True)
    try:
        # Use a savepoint so a duplicate certificate can be reported as validation
        # feedback without leaving the outer detail transaction unusable.
        with transaction.atomic():
            transfer = serializer.save(status=LivestockOwnershipTransfer.Status.PENDING, reviewed_by=None, reviewed_at=None, review_remarks="")
    except IntegrityError as exc:
        raise ValidationError({"detail": "This animal already has a pending transfer."}) from exc
    notify_role(role_name="MAO", notification_type=Notification.NotificationType.GENERAL, title="Ownership Transfer Resubmitted",
        message=f"Transfer certificate {transfer.transfer_certificate_number} was corrected and resubmitted.",
        link=f"/ownership-transfers?transferId={transfer.pk}",
        related_entity_type="ownership_transfer", related_entity_id=transfer.pk)
    return Response(LivestockOwnershipTransferSerializer(transfer).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def next_transfer_certificate_number(request):
    """Return the next auto-generated sequential Accountable Form No. 52 certificate number (BTG-YYYY-XXXXXX)."""
    actor_role = role_name(request.user)
    if actor_role not in {"AUCTION", "MAO", "ADMIN"}:
        raise ValidationError({"detail": "You do not have permission to inspect certificate numbers."})
    from smartlivestock.seed_tags import generate_unique_transfer_certificate_number
    return Response({"certificate_number": generate_unique_transfer_certificate_number()})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def review_ownership_transfer(request, pk):
    transfer = get_object_or_404(
        # Nullable seller/buyer/animal joins cannot be locked by PostgreSQL.
        # Lock the transfer itself; approval locks its animal separately below.
        scope_reviewer_queryset(LivestockOwnershipTransfer.objects.select_for_update(of=("self",)).select_related(
            "livestock", "previous_owner__user", "new_owner__user"
        ), request.user), pk=pk,
    )
    target = request.data.get("status")
    remarks = request.data.get("remarks", "")
    reviewer_role = require_action(request.user, "ownership_transfers", "review")
    validate_review_transition(domain="ownership_transfers", role=reviewer_role,
        current=transfer.status, target=target, remarks=remarks)
    if target == LivestockOwnershipTransfer.Status.APPROVED:
        if transfer.livestock_id:
            animal = LivestockInventory.objects.select_for_update().get(pk=transfer.livestock_id)
            if animal.farmer_id != transfer.previous_owner_id:
                raise ValidationError({"livestock": "The recorded previous owner no longer owns this animal."})
            # Recheck eligibility in case the registered animal changed after submission.
            if (animal.entry_type != LivestockInventory.EntryType.INDIVIDUAL or animal.quantity != 1
                    or animal.status != LivestockInventory.StatusType.APPROVED
                    or animal.operational_status != LivestockInventory.OperationalStatus.ACTIVE):
                raise ValidationError({"livestock": "The animal is no longer eligible for an ownership transfer."})
        if transfer.owner_type == LivestockOwnershipTransfer.OwnerType.REGISTERED_FARMER:
            if transfer.new_owner is None or transfer.new_owner.user.role.role_name != "FARMER" or transfer.new_owner.user.account_status != "APPROVED":
                raise ValidationError({"new_owner": "The selected owner is no longer an approved Farmer account."})
        elif transfer.new_owner_id is not None or not transfer.external_owner_name or not transfer.external_owner_address:
            raise ValidationError({"new_owner": "External buyer details are incomplete or conflict with a Farmer account."})

        if transfer.livestock_id:
            # Keep the registered animal row in the seller's history as SOLD and clear its active COLC.
            animal.operational_status = LivestockInventory.OperationalStatus.SOLD
            animal.operational_status_changed_at = timezone.now()
            animal.batch = None
            animal.ownership_certificate_number = ""
            animal.ownership_certificate_recorded_by = None
            animal.ownership_certificate_recorded_at = None
            animal.save(update_fields=[
                "operational_status",
                "operational_status_changed_at",
                "batch",
                "ownership_certificate_number",
                "ownership_certificate_recorded_by",
                "ownership_certificate_recorded_at",
            ])

    transfer.status = target
    transfer.reviewed_by = request.user
    transfer.reviewed_at = timezone.now()
    transfer.review_remarks = remarks
    transfer.save(update_fields=["status", "reviewed_by", "reviewed_at", "review_remarks"])

    if target == LivestockOwnershipTransfer.Status.SUBJECT_TO_REVISION:
        if role_name(transfer.created_by) == "AUCTION":
            create_notification(user=transfer.created_by, notification_type=Notification.NotificationType.GENERAL,
                title=f"Revision required: transfer {transfer.transfer_certificate_number}",
                message=remarks, link="/auction-ownership-transfers",
                related_entity_type="ownership_transfer", related_entity_id=transfer.pk)
        else:
            notify_review_revision(transfer.previous_owner, request.user,
                title=f"Revision required: transfer {transfer.transfer_certificate_number}",
                message=remarks, link=f"/sibat/ownership-transfers?transferId={transfer.pk}")
    elif target == LivestockOwnershipTransfer.Status.APPROVED:
        # The seller's historical animal row remains linked to them; the transfer event names the buyer.
        buyer_name = (
            transfer.new_owner.user.get_full_name().strip() or transfer.new_owner.user.username
            if transfer.new_owner_id else transfer.external_owner_name
        )
        # Link only arrival-confirmed paperwork belonging to this seller and
        # animal. Approval of a walk-in sale remains available without a plan.
        if transfer.livestock_id:
            for prereg in AnimalDisposition.objects.select_for_update().filter(
                livestock_id=transfer.livestock_id, livestock__farmer_id=transfer.previous_owner_id,
                intent="FOR_SALE", registration_status="CHECKED", sale_transfer__isnull=True,
            ):
                prereg.registration_status = "COMPLETED"
                prereg.sale_transfer = transfer
                prereg.workflow_history = [*(prereg.workflow_history or []), {"from": "CHECKED", "to": "COMPLETED", "by": request.user.get_full_name() or request.user.username, "at": timezone.now().isoformat(), "notes": f"Transfer {transfer.pk} approved"}]
                prereg.save(update_fields=["registration_status", "sale_transfer", "workflow_history"])

        notified_farmers = [transfer.previous_owner] if transfer.previous_owner_id else []
        if transfer.new_owner_id:
            notified_farmers.append(transfer.new_owner)
        animal_name = transfer.livestock.tag_number or transfer.livestock.livestock_type.name if transfer.livestock_id else transfer.external_livestock_type
        for farmer in notified_farmers:
            is_buyer = farmer.pk == transfer.new_owner_id
            create_notification(user=farmer.user, notification_type=Notification.NotificationType.GENERAL,
                title="Livestock Ownership Transfer Approved",
                message=(
                    f"You are recorded as the new owner of {animal_name}. Register it in your inventory to track it in SmartLivestock."
                    if is_buyer else
                    f"Ownership transfer for {animal_name} was approved and marked SOLD in your inventory history. Buyer: {buyer_name}."
                ),
                link="/livestock-inventory" if is_buyer or not transfer.livestock_id else f"/livestock-inventory/{transfer.livestock_id}")

        if not transfer.livestock_id:
            create_notification(user=transfer.created_by, notification_type=Notification.NotificationType.GENERAL,
                title="Outside livestock transfer approved",
                message=f"Transfer certificate {transfer.transfer_certificate_number} for {transfer.external_livestock_type} was approved as an external market record. It was not added to local inventory.",
                link="/auction-ownership-transfers", related_entity_type="ownership_transfer", related_entity_id=transfer.pk)

    return Response(LivestockOwnershipTransferSerializer(transfer).data)
