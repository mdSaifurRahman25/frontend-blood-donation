export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type UserRole = "donor" | "volunteer" | "admin";

export type UserStatus = "active" | "blocked";

export type DonationStatus = "pending" | "inprogress" | "done" | "canceled";

export interface DonorCooldown {
  isEligible: boolean;
  daysRemaining: number;
  nextEligibleDate: string | null;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatar: string;
  bloodGroup: BloodGroup;
  district: string;
  upazila: string;
  lastDonatedAt?: string | null;
  isAvailable?: boolean;
  telegramChatId?: string | null;
  partnerGroupId?: string | null;
  reliabilityScore?: number;
  cooldown?: DonorCooldown;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface DonorInfo {
  name: string;
  email: string;
  donorId: string;
}

export interface DonationRequest {
  _id: string;
  requesterId: string;
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: BloodGroup;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  donationStatus: DonationStatus;
  donorInfo: DonorInfo | null;
  createdAt: string;
  updatedAt: string;
}

export interface FundRecord {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  amount: number;
  currency: string;
  transactionId: string;
  paymentMethod: "sslcommerz" | "stripe";
  status: "pending" | "paid" | "failed" | "canceled";
  fundingDate: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  ok: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}
