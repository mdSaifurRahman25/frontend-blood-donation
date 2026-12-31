export interface ViralCardInput {
  requestCode: string;
  bloodGroup: string;
  bagsNeeded: number;
  hospitalName: string;
  district: string;
  upazila: string;
  requiredTime: string;
  patientName?: string;
}

/**
 * Generates a clean 1080x1080 Facebook-ready Bangla blood request card PNG and downloads it.
 */
export function downloadBanglaRequestCard(input: ViralCardInput): void {
  if (typeof window === "undefined") return;

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Soft rose background
  ctx.fillStyle = "#fff1f2";
  ctx.fillRect(0, 0, 1080, 1080);

  // Inner white card with crisp 2px border
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#fecdd3";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(64, 64, 952, 952, 36);
  ctx.fill();
  ctx.stroke();

  // Top rose pill header
  ctx.fillStyle = "#e11d48";
  ctx.beginPath();
  ctx.roundRect(120, 120, 440, 68, 34);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("জরুরি রক্তের প্রয়োজন", 165, 165);

  // Blood group badge circle on right
  ctx.fillStyle = "#fff1f2";
  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(860, 210, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e11d48";
  ctx.font = "bold 76px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(input.bloodGroup, 860, 236);
  ctx.textAlign = "left";

  // Details
  ctx.fillStyle = "#27272a";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText(`${input.bagsNeeded} ব্যাগ ${input.bloodGroup} রক্ত প্রয়োজন`, 120, 295);

  ctx.fillStyle = "#52525c";
  ctx.font = "30px sans-serif";
  ctx.fillText(`রোগী: ${input.patientName || "জরুরি রোগী"}`, 120, 385);
  ctx.fillText(`হাসপাতাল: ${input.hospitalName.slice(0, 38)}`, 120, 450);
  ctx.fillText(`লোকেশন: ${input.upazila}, ${input.district}`, 120, 515);
  ctx.fillText(`সময়: ${input.requiredTime}`, 120, 580);

  // Verification / CTA box
  ctx.fillStyle = "#ecfdf5";
  ctx.strokeStyle = "#a4f4cf";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(120, 650, 840, 145, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#009767";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText("রক্তদানে আগ্রহী হলে নিচের লিংকে গিয়ে Accept করুন:", 156, 708);
  ctx.fillStyle = "#18181b";
  ctx.font = "bold 28px monospace";
  ctx.fillText(
    `frontend-blood-donation-ruby.vercel.app/r/${input.requestCode}`,
    156,
    760
  );

  // Footer branding & medical disclaimer
  ctx.fillStyle = "#71717b";
  ctx.font = "22px sans-serif";
  ctx.fillText(
    "রক্ত সম্পূর্ণ স্বেচ্ছায় ও বিনামূল্যে দান করা হয় • হাসপাতাল/ব্লাড ব্যাংকে ক্রস-ম্যাচিং আবশ্যক",
    120,
    875
  );

  ctx.fillStyle = "#e11d48";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(`Powered by BloodLink  •  Code: ${input.requestCode}`, 120, 945);

  const link = document.createElement("a");
  link.download = `bloodlink-${input.requestCode}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
