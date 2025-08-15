import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type { AllSchedulesResponseDto } from "../dto/HospitalDto";
import type { OffsetPaginatedResponseDto, OffsetPaginatedWithDateRequestParams } from "../../../../shared/infrastructure/api/dto";
import type { OffsetPaginatedRequestParams } from "../../../../shared/infrastructure/api/dto";
import type { OffsetPaginatedWithOptionalDateRequestParams } from "~/shared/infrastructure/api/dto";

export const hospitalApi = {

  /**
   * 모든 일정 목록 조회 (병원, 일반상담 pagination 및 sorting 지원)
   */
  getAllSchedules: async (searchParams: {
    meetingType: "withDoctor" | "withEmployee";
  }, paginationParams: OffsetPaginatedWithOptionalDateRequestParams, ): Promise<OffsetPaginatedResponseDto<AllSchedulesResponseDto>> => {
    const response = await httpClient.get<OffsetPaginatedResponseDto<AllSchedulesResponseDto>>(
      "/api/v1/meetings/meeting-type",
      { params: {...searchParams, ...paginationParams } }
    );
    
    return response.data
  },
};
