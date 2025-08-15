import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type { 
  ConsultationDto, 
  RegisterEmployeeScheduleRequestDto,
  EmployeeScheduleResponseDto 
} from "../dto/ConsultationDto";
import type { ResponseDto } from "../../../../shared/infrastructure/api/dto";

export const consultationApi = {
  /**
   * 대시보드용 상담 일정 목록 조회 (쿠키 기반 사용자 식별)
   */
  getConsultations: async (): Promise<ConsultationDto[]> => {
    const response = await httpClient.get<ResponseDto<ConsultationDto[]>>(
      "/api/v1/consultation-schedules/dashboard",
    );
    return response.data.result ?? [];
  },

  registerEmployeeSchedule: async (request: RegisterEmployeeScheduleRequestDto): Promise<void> => {
    const response = await httpClient.post<ResponseDto<void>>(
      "/api/v1/meeting/redis/schedule/register/employee",
      request,
    );
    return response.data.result ?? undefined;
  },

  // 간호사가 선택한 상담 일정 조회 API 추가
  getEmployeeSchedule: async (): Promise<EmployeeScheduleResponseDto> => {
    const response = await httpClient.get<ResponseDto<EmployeeScheduleResponseDto>>(
      "/api/v1/meeting/redis/schedule/employee",
    );
    return response.data.result ?? { checkedTime: [] };
  },
};
