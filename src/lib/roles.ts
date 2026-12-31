import type { UserRole } from "@/types";

export type ClubRole = "club_admin" | "club_volunteer" | "club_member";
export type ClubMembershipStatus = "pending" | "approved" | "rejected";

export interface MyClubMembershipItem {
  _id: string;
  clubRole: ClubRole;
  status: ClubMembershipStatus;
  createdAt: string;
  club: {
    _id: string;
    name: string;
    slug: string;
    type: string;
    district: string;
    isVerified: boolean;
  } | null;
}

export interface ClubMemberItem {
  _id: string;
  clubRole: ClubRole;
  status: ClubMembershipStatus;
  createdAt: string;
  user: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    bloodGroup: string;
    district: string;
    upazila: string;
    avatar?: string;
    isAvailable?: boolean;
  } | null;
}

export function getPlatformRoleLabel(role?: UserRole | string | null): string {
  switch (role) {
    case "admin":
      return "Super Admin";
    case "volunteer":
      return "Platform Volunteer";
    case "donor":
    default:
      return "Member";
  }
}

export function getClubRoleLabel(clubRole?: ClubRole | string | null): string {
  switch (clubRole) {
    case "club_admin":
      return "Club Admin";
    case "club_volunteer":
      return "Club Volunteer";
    case "club_member":
    default:
      return "Club Member";
  }
}
