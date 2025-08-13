import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OffsetPaginatedRequestParams } from "~/shared/infrastructure/api/dto";
import { HospitalService } from "../services/HospitalService";

const hospitalService = HospitalService.getInstance();

// 대시보드용 병원 일정 조회
export const useHospitals = () => {
  return useQuery({
    queryKey: ["hospitals"],
    queryFn: () => hospitalService.getHospitals(),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

// 보호자용 (guardian/hospital-schedules)
export const useHospitalsForGuardian = (guardianId?: string) => {
  return useQuery({
    queryKey: ["hospitalsForGuardian", guardianId],
    queryFn: () =>
      hospitalService.getHospitalsForGuardian(guardianId || "mock-guardian-id"),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

export const useAllSchedules = (
  searchParams: {
    meetingType: "withDoctor" | "withEmployee";
  },
  paginationParams: OffsetPaginatedRequestParams
) => {
  return useQuery({
    queryKey: ["allSchedules", searchParams, paginationParams],
    queryFn: () =>
      hospitalService.getAllSchedules(searchParams, paginationParams),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
    placeholderData: keepPreviousData,
  });
};
