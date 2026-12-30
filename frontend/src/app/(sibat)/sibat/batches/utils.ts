import api from "@/lib/axios";
import type { BatchItem, BatchSummaryPage } from "./types";

export async function fetchAllHerdSummaries(): Promise<BatchSummaryPage> {
  const pageSize = 100;
  const first = (
    await api.get<BatchSummaryPage>("livestock/batches/", {
      params: { summary: "true", page: 1, page_size: pageSize },
    })
  ).data;
  const pageCount = Math.ceil(first.count / pageSize);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      api.get<BatchSummaryPage>("livestock/batches/", {
        params: { summary: "true", page: index + 2, page_size: pageSize },
      }),
    ),
  );
  return {
    ...first,
    results: [
      ...first.results,
      ...remainingPages.flatMap((response) => response.data.results),
    ],
  };
}

export function csvCell(value: unknown) {
  const text = value == null ? "" : String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
}

export function exportHerdRosterCsv(batches: BatchItem[]) {
  const headers = [
    "Row Type",
    "Batch Code",
    "Batch Name",
    "Farmer",
    "Barangay",
    "Livestock Type",
    "Review Status",
    "Herd Status",
    "Housing Pen",
    "Feed Type",
    "Target Weight",
    "Target Harvest Date",
    "Animal Tag",
    "Animal Breed",
    "Animal Sex",
    "Animal Weight",
    "Animal Review Status",
    "Last Vaccination Date",
    "Animal Registered At",
  ];
  const rows = batches.flatMap((batch) => {
    const shared = [
      batch.batch_code,
      batch.batch_name,
      batch.farmer_name,
      batch.barangay_name,
      batch.livestock_type_name,
      batch.review_status,
      batch.status,
      batch.housing_pen,
      batch.feed_type,
      batch.target_weight,
      batch.target_harvest_date,
    ];
    if (batch.animals?.length) {
      return batch.animals.map((animal) => [
        "Animal",
        ...shared,
        animal.tag_number,
        animal.breed,
        animal.sex,
        animal.weight,
        animal.status,
        animal.last_vaccination_date,
        animal.created_at,
      ]);
    }
    return [["Batch", ...shared, "", "", "", "", "", "", ""]];
  });
  const content = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const blobUrl = URL.createObjectURL(
    new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `sibat-livestock-batches-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
}
