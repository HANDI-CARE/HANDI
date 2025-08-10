import { type RouteConfig, index, route } from "@react-router/dev/routes";

// 공용 라우트
export const commonRoutes = [
  index("presentation/pages/home/Home.tsx"),
  route("login", "presentation/pages/login/Login.tsx"),
  route("social-login", "presentation/pages/login/SocialLogin.tsx"),

  // 온보딩 관련 라우트 (login 폴더로 이동)
  route("role-selection", "presentation/pages/login/RoleSelection.tsx"),
  route("organization-code", "presentation/pages/login/OrganizationCode.tsx"),
  route("additional-info", "presentation/pages/login/AdditionalInfo.tsx"),
  route("profile", "presentation/pages/login/Profile.tsx"),

  // 화상 통화
  route("video-call/:roomName", "presentation/pages/video-call/VideoCall.tsx"),
] satisfies RouteConfig;

// 간호사 모드 라우트
export const nurseRoutes = [
  route("nurse/dashboard", "presentation/pages/nurse/Dashboard.tsx"),
  route("nurse/consultation", "presentation/pages/nurse/Consultation.tsx"),
  route(
    "nurse/consultation-schedules",
    "presentation/pages/nurse/ConsultationSchedules.tsx"
  ),
  route(
    "nurse/consultation-schedule-management",
    "presentation/pages/nurse/ConsultationScheduleManagement.tsx"
  ),
  route(
    "nurse/hospital-schedules",
    "presentation/pages/nurse/HospitalSchedules.tsx"
  ),
  route("nurse/patients", "presentation/pages/nurse/Patients.tsx"),
  route(
    "nurse/patients/:patientId",
    "presentation/pages/nurse/patient-detail/PatientDetail.tsx"
  ),
  route(
    "nurse/medication-check",
    "presentation/pages/nurse/MedicationCheck.tsx"
  ),
  route(
    "nurse/document-archive",
    "presentation/pages/nurse/DocumentArchive.tsx"
  ),
  route("nurse/video-call", "presentation/pages/nurse/VideoCall.tsx"),
] satisfies RouteConfig;

// 보호자 모드 라우트
export const guardianRoutes = [
  route("guardian/dashboard", "presentation/pages/guardian/Dashboard.tsx"),
  route("guardian/patients", "presentation/pages/guardian/Patients.tsx"),
  route(
    "guardian/hospital-schedules",
    "presentation/pages/guardian/HospitalSchedules.tsx"
  ),
  route(
    "guardian/consultation",
    "presentation/pages/guardian/Consultation.tsx"
  ),
] satisfies RouteConfig;

// 관리자 모드 라우트
export const adminRoutes = [
  route("admin/hospital", "presentation/pages/admin/Hospital.tsx"),
  route("admin/settings", "presentation/pages/admin/Settings.tsx"),
  route("admin/users", "presentation/pages/admin/users/Users.tsx"),
  route("admin/seniors", "presentation/pages/admin/seniors/Seniors.tsx"),
  route(
    "admin/organization",
    "presentation/pages/admin/organizations/Organization.tsx"
  ),
] satisfies RouteConfig;

export default [
  ...commonRoutes,
  ...nurseRoutes,
  ...guardianRoutes,
  ...adminRoutes,
] satisfies RouteConfig;
