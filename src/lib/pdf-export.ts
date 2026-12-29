import type { User } from "@/types";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Opens a clean print-to-PDF window containing the filtered donor list.
 */
export function exportDonorsToPdf(
  donors: User[],
  filters: { bloodGroup?: string; district?: string; upazila?: string }
): void {
  if (typeof window === "undefined" || donors.length === 0) return;

  const filterSummary = [
    filters.bloodGroup ? `Blood Group: ${filters.bloodGroup}` : "All Blood Groups",
    filters.district ? `District: ${filters.district}` : "All Districts",
    filters.upazila ? `Upazila: ${filters.upazila}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const rowsHtml = donors
    .map(
      (d, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(d.name)}</strong></td>
        <td>${escapeHtml(d.bloodGroup)}</td>
        <td>${escapeHtml(d.email)}</td>
        <td>${escapeHtml(d.upazila)}, ${escapeHtml(d.district)}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>BloodLink — Donor Search Results</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; color: #27272a; padding: 32px; }
      h1 { margin: 0; font-size: 22px; color: #e11d48; }
      p { margin: 6px 0 20px; font-size: 13px; color: #52525c; }
      table { width: 100%; border-collapse: collapse; font-size: 13px; }
      th, td { border: 1px solid #e4e4e7; padding: 10px 12px; text-align: left; }
      th { background: #fff1f2; color: #9f1239; font-weight: 600; }
      @media print { body { padding: 0; } }
    </style>
  </head>
  <body>
    <h1>BloodLink — Active Donor Directory</h1>
    <p>${escapeHtml(filterSummary)} · Generated on ${new Date().toLocaleDateString()}</p>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Donor Name</th>
          <th>Blood Group</th>
          <th>Email</th>
          <th>Location</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <script>window.onload = function() { window.print(); };</script>
  </body>
</html>`;

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) return;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
