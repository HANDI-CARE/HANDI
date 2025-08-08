import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type { HospitalDto } from "../dto/HospitalDto";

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
};
