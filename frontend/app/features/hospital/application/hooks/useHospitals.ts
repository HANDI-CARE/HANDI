import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { OffsetPaginatedWithDateRequestParams, OffsetPaginatedWithOptionalDateRequestParams } from "~/shared/infrastructure/api/dto";
import { HospitalService } from "../services/HospitalService";

const hospitalService = HospitalService.getInstance();

/**
 * 병원 및 상담 일정 조회
 */
export const useAllSchedules = (
  searchParams: {
    meetingType: "withDoctor" | "withEmployee";
  },
  paginationParams: OffsetPaginatedWithOptionalDateRequestParams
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
