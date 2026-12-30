export interface ChildAnimal {
  id: number;
  tag_number: string;
  breed: string;
  sex: string;
  age?: { years: number; months: number; total_months: number } | null;
  weight: number | string | null;
  photo_url?: string | null;
  avatar_key?: string | null;
  last_vaccination_date?: string | null;
  status: "PENDING" | "VERIFIED" | "APPROVED" | "SUBJECT_TO_REVISION" | "REJECTED";
  review_remarks?: string | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  created_at?: string;
}

export interface BatchItem {
  id: number;
  farmer: number | null;
  farmer_name: string;
  barangay_id?: number | null;
  barangay_name: string;
  livestock_type: number;
  livestock_type_name: string;
  batch_name: string;
  batch_code: string;
  photo_url?: string | null;
  photos?: string[];
  housing_pen: string;
  feed_type: string;
  target_weight: number | string | null;
  target_harvest_date?: string | null;
  status: string;
  notes?: string;
  total_animals: number;
  enrolled_animals?: number;
  pending_animals?: number;
  verified_animals?: number;
  approved_animals?: number;
  revision_animals?: number;
  rejected_animals?: number;
  average_weight: number | string | null;
  animals: ChildAnimal[];
  review_status:
    | "PENDING"
    | "VERIFIED"
    | "APPROVED"
    | "SUBJECT_TO_REVISION"
    | "REJECTED"
    | "MIXED"
    | "NO_ANIMALS";
  review_remarks?: string | null;
  reviewed_by_name?: string | null;
  reviewed_at?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface BatchSummaryPage {
  count: number;
  results: BatchItem[];
  summary: {
    totalAnimals: number | null;
    totalHerds: number;
    pendingAnimals: number | null;
    verifiedAnimals: number | null;
    approvedAnimals: number | null;
    revisionAnimals: number | null;
    rejectedAnimals: number | null;
  };
}
