export interface User {
  id: number;
  oauthUserId: number;
  organizationId: number;
  isApproved: boolean;
  role: UserRole;
  name: string;
  email: string;
  phoneNumber: string;
  profileImageUrl: string;
  address: string;
  fcmToken: string;
  needsAdditionalInfo: boolean;
}

export enum UserRole {
  NURSE = "nurse",
  GUARDIAN = "guardian",
  ADMIN = "admin",
}

export interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
