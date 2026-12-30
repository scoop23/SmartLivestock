import { httpError } from "@/lib/http-error";

export type OwnerType =
  | "REGISTERED_FARMER"
  | "EXTERNAL_INDIVIDUAL"
  | "COMPANY"
  | "TRADER"
  | "OTHER";

export type LivestockTypeOption = { id: number; name: string };

export type FarmerLookup = {
  id: number;
  name: string;
  username: string;
  email: string;
  rsbsa_number: string;
  address: string;
  barangay: string;
};

export type FarmerAnimal = {
  id: number;
  tag_number: string;
  livestock_type_name: string;
  sex: string;
  breed: string;
  weight: string | null;
  age: string | null;
  ownership_certificate_number: string;
  registration_status:
    | "PENDING"
    | "VERIFIED"
    | "APPROVED"
    | "SUBJECT_TO_REVISION"
    | "REJECTED";
  transfer_eligible: boolean;
  sale_intent: {
    target_date: string | null;
    target_destination: string;
    notes: string;
  } | null;
};

export type TransferTraits = {
  sex_at_transfer: string;
  age_at_transfer: string;
  breed_at_transfer: string;
  weight_at_transfer_kg: string;
  animal_description: string;
  municipality_brand: string;
  owner_brand: string;
};

export function recordedTraits(animal: FarmerAnimal): TransferTraits {
  return {
    sex_at_transfer: ["MALE", "FEMALE"].includes(animal.sex?.toUpperCase())
      ? animal.sex.toUpperCase()
      : "",
    age_at_transfer: animal.age || "",
    breed_at_transfer: animal.breed || "",
    weight_at_transfer_kg: animal.weight || "",
    animal_description: "",
    municipality_brand: "",
    owner_brand: "",
  };
}

export type Transfer = {
  id: number;
  livestock: number | null;
  previous_owner: number | null;
  livestock_tag: string;
  livestock_type_name: string;
  new_owner: number | null;
  previous_owner_name: string;
  new_owner_name: string;
  transfer_certificate_number: string;
  transfer_date: string;
  purchase_price: string | null;
  status: string;
  owner_type: OwnerType;
  external_owner_name: string;
  external_owner_address: string;
  original_certificate_number: string;
  municipality: string;
  province: string;
  external_seller_name: string;
  external_seller_address: string;
  external_livestock_type: string;
  external_livestock_tag_number: string;
  origin_municipality: string;
  origin_province: string;
  animal_description: string;
  breed_at_transfer: string;
  weight_at_transfer_kg: string | null;
  sex_at_transfer: string;
  age_at_transfer: string;
  municipality_brand: string;
  owner_brand: string;
  can_edit: boolean;
};

export type OwnershipTransferSubmission = {
  values: Record<string, FormDataEntryValue | null>;
  transferId?: number;
  animalCount: number;
  buyerName: string;
  isCorrection: boolean;
  isOutsideLivestock: boolean;
};

export function getLocalDateInputValue() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getOwnershipTransferLoadError(error: unknown, fallback: string) {
  const requestError = httpError(error);
  const status = requestError?.response?.status;
  const detail = requestError?.response?.data?.detail || requestError?.response?.data?.error;

  if (status === 401)
    return "Your session has expired. Sign in again, then reload this page.";
  if (status === 403)
    return "Your account is missing Auction access for this request. Ask an administrator to verify its role.";
  if (status === 404)
    return detail || "The Farmer or livestock record could not be found.";
  if (status && status >= 500)
    return `${fallback} The server returned an error (HTTP ${status}); check the Django logs and database migrations.`;
  if (detail) return typeof detail === "string" ? detail : fallback;
  if (!requestError?.response)
    return "Could not reach the livestock server. Check that the backend is running and try again.";
  return `${fallback} (HTTP ${status}).`;
}

export function formatTransferDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "Not specified";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  }
  return dateStr;
}
