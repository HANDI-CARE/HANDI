import type { OffsetPaginatedWithOptionalDateRequestParams } from "~/shared/infrastructure/api/dto";
import type {
  OffsetPaginatedResponseDto,
  ResponseDto,
} from "../../../../shared/infrastructure/api/dto";
import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type {
  AllSchedulesDto,
  AllSchedulesResponseDto,
  CreateMeetingRequestDto,
  CreateMeetingResponseDto,
} from "../dto/HospitalDto";

export const hospitalApi = {
  /**
   * 상담 상세정보 조회
   */
  getMeeting: async (
    meetingId: number
  ): Promise<ResponseDto<AllSchedulesDto>> => {
    const response = await httpClient.get<ResponseDto<AllSchedulesDto>>(
      `/api/v1/meetings/${meetingId}`
    );
    return response.data;
  },

  /**
   * 모든 일정 목록 조회 (병원, 일반상담 pagination 및 sorting 지원)
   */
  getAllSchedules: async (
    searchParams: {
      meetingType: "withDoctor" | "withEmployee";
    },
    paginationParams: OffsetPaginatedWithOptionalDateRequestParams
  ): Promise<OffsetPaginatedResponseDto<AllSchedulesResponseDto>> => {
    const response = await httpClient.get<
      OffsetPaginatedResponseDto<AllSchedulesResponseDto>
    >("/api/v1/meetings/meeting-type", {
      params: { ...searchParams, ...paginationParams },
    });

    return response.data;
  },

  createNewMeeting: async (
    requestDto: CreateMeetingRequestDto
  ): Promise<ResponseDto<CreateMeetingResponseDto>> => {
    const response = await httpClient.post<
      ResponseDto<CreateMeetingResponseDto>
    >("/api/v1/meetings", requestDto);
    return response.data;
  },
};
