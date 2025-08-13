import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type { ConsultationDto } from "../dto/ConsultationDto";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T;
}

export const consultationApi = {
  /**
   * 대시보드용 상담 일정 목록 조회 (쿠키 기반 사용자 식별)
   */
  getConsultations: async (): Promise<ConsultationDto[]> => {
    const response = await httpClient.get<ApiResponse<ConsultationDto[]>>(
      "/api/v1/consultation-schedules/dashboard",
    );
    return response.data.result;
  },
};
