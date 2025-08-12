// API 응답용 User DTO
export interface UserResponseDto {
  id: number;
  oauthUserId: number;
  organizationId: number;
  isApproved: boolean;
  role: string;
  name: string;
  email: string;
  phoneNumber: string;
  profileImageUrl: string;
  address: string;
  fcmToken: string;
  createdAt: string;
  updatedAt: string;
  needsAdditionalInfo: boolean;
}

// 사용자 초기 정보 등록 DTO
export interface SetUserInfoRequestDto {
  name: string;
  phoneNumber: string;
  organizationId: number;
  role: string;
  profileImageUrl: string;
  address: string;
}

// 사용자 업데이트 요청 DTO
export interface UpdateUserRequestDto {
  name?: string;
  email?: string;
  phone_number?: string;
  department?: string;
  profile_image_url?: string;
}

// 기관 코드 검증 요청 DTO
export interface VerifyOrganizationCodeRequestDto {
  userInputCode: string;
}

// 기관 코드 검증 결과 DTO
export interface VerifyOrganizationCodeResultDto {
  phoneNumber: string;
  organizationId: number;
  role: "EMPLOYEE" | "GUARDIAN" | "ADMIN";
}
