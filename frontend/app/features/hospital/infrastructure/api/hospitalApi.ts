import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type { AllSchedulesDto, HospitalDto } from "../dto/HospitalDto";
import type { OffsetPaginatedResponseDto } from "../../../../shared/infrastructure/api/dto";
import type { OffsetPaginatedRequestParams } from "../../../../shared/infrastructure/api/dto";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T;
}

export const hospitalApi = {
  /**
   * 대시보드용 병원 일정 목록 조회 (쿠키 기반 사용자 식별)
   */
  getHospitals: async (): Promise<HospitalDto[]> => {
    const response = await httpClient.get<ApiResponse<HospitalDto[]>>(
      "/api/v1/hospital-schedules/dashboard",
    );
    return response.data.result;
  },

  /**
   * 모든 일정 목록 조회 (병원, 일반상담 pagination 및 sorting 지원)
   */
  getAllSchedules: async (searchParams: {
    meetingType: "withDoctor" | "withEmployee";
  }, paginationParams: OffsetPaginatedRequestParams, ): Promise<OffsetPaginatedResponseDto<AllSchedulesDto[]>> => {
    const response = await httpClient.get<OffsetPaginatedResponseDto<AllSchedulesDto[]>>(
      "/api/v1/meetings/meeting-type",
      { params: {...searchParams, ...paginationParams } }
    );
    
    return response.data
  },
};
