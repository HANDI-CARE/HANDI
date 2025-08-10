import type {
  OffsetPaginatedRequestParams,
  OffsetPaginatedResponseDto,
} from "~/shared/infrastructure/api/dto";
import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type {
  AddObservationRecordRequestDto,
  AddObservationRecordResponseDto,
  ConsultationScheduleResponseDto,
  CreateConsultationScheduleRequestDto,
  CreateHealthRecordRequestDto,
  CreatePatientRequestDto,
  DeleteObservationRecordResponseDto,
  GetObservationRecordResponseDto,
  HealthRecordResponseDto,
  MedicationScheduleDto,
  ObservationRecordResponseDto,
  PaginatedResponseDto,
  PatientDataDto,
  PatientListDto,
  PatientResponseDto,
  SeniorEmployeeResponseDto,
  TodayMedicationScheduleDto,
  UpdateObservationRecordRequestDto,
  UpdateObservationRecordResponseDto,
  UpdatePatientRequestDto,
} from "../dto/PatientDto";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T;
}

/**
 * 환자 관련 API 호출 함수들 (통합)
 */
export const patientApi = {
  /**
   * 대시보드용 환자 리스트 조회 API (쿠키 기반 사용자 식별)
   * GET /api/v1/significant/recent
   */
  async getRecentSignificant(): Promise<PatientListDto[]> {
    const response = await httpClient.get<ApiResponse<PatientListDto[]>>(
      "/api/v1/significant/recent"
    );
    return response.data.result;
  },

  /**
   * 특정 투약 스케줄 조회 API
   * GET /api/v1/medicationSchedules/{id}
   */
  async getMedicationSchedule(id: number): Promise<MedicationScheduleDto> {
    const response = await httpClient.get<ApiResponse<MedicationScheduleDto>>(
      `/api/v1/medicationSchedules/${id}`
    );
    return response.data.result;
  },

  /**
   * 간호사 담당 환자들의 오늘 복약 스케줄 조회 API
   * GET /api/v1/medicationSchedules/today
   */
  async getTodayMedicationSchedules(): Promise<MedicationScheduleDto[]> {
    const response = await httpClient.get<ApiResponse<MedicationScheduleDto[]>>(
      "/api/v1/medicationSchedules/today"
    );
    return response.data.result;
  },

  /**
   * 오늘 복약 내역 조회 API (새로운 응답 구조)
   * GET /api/v1/medications/today
   */
  async getTodayMedicationSchedulesNew(): Promise<
    TodayMedicationScheduleDto[]
  > {
    const response = await httpClient.get<
      ApiResponse<TodayMedicationScheduleDto[]>
    >("/api/v1/medications/today");
    return response.data.result;
  },

  /**
   * 대시보드용 환자 데이터 조회 API
   * GET /patients/dashboard
   */
  async getPatientDataForDashboard(nurseId: string): Promise<PatientDataDto[]> {
    const response = await httpClient.get<PatientDataDto[]>(
      `/patients/dashboard`,
      {
        params: { nurse_id: nurseId },
      }
    );
    return response.data;
  },

  /**
   * 보호자용 환자 데이터 조회 API
   * GET /patients/guardian
   */
  async getPatientsForGuardian(guardianId: string): Promise<PatientDataDto[]> {
    const response = await httpClient.get<PatientDataDto[]>(
      `/patients/guardian`,
      {
        params: { guardian_id: guardianId },
      }
    );
    return response.data;
  },

  /**
   * 환자 목록 조회 API
   * GET /patients
   */
  async getPatients(params?: {
    nurse_id?: string;
    page?: number;
    limit?: number;
    search?: string;
    gender?: "male" | "female";
    age_min?: number;
    age_max?: number;
  }): Promise<PaginatedResponseDto<PatientResponseDto>> {
    const response = await httpClient.get<
      PaginatedResponseDto<PatientResponseDto>
    >("/patients", { params });
    return response.data;
  },

  /**
   * 특정 환자 조회 API
   * GET /patients/:id
   */
  async getPatient(patientId: string): Promise<PatientResponseDto> {
    const response = await httpClient.get<PatientResponseDto>(
      `/patients/${patientId}`
    );
    return response.data;
  },

  /**
   * 환자 생성 API
   * POST /patients
   */
  async createPatient(
    patientData: CreatePatientRequestDto
  ): Promise<PatientResponseDto> {
    const response = await httpClient.post<PatientResponseDto>(
      "/patients",
      patientData
    );
    return response.data;
  },

  /**
   * 환자 정보 업데이트 API
   * PUT /patients/:id
   */
  async updatePatient(
    patientId: string,
    patientData: UpdatePatientRequestDto
  ): Promise<PatientResponseDto> {
    const response = await httpClient.put<PatientResponseDto>(
      `/patients/${patientId}`,
      patientData
    );
    return response.data;
  },

  /**
   * 환자 삭제 API
   * DELETE /patients/:id
   */
  async deletePatient(patientId: string): Promise<void> {
    await httpClient.delete(`/patients/${patientId}`);
  },

  /**
   * 환자 검색 API
   * GET /patients/search
   */
  async searchPatients(params: {
    q: string;
    nurse_id?: string;
    limit?: number;
  }): Promise<PatientResponseDto[]> {
    const response = await httpClient.get<PatientResponseDto[]>(
      "/patients/search",
      { params }
    );
    return response.data;
  },

  /**
   * 환자 통계 조회 API
   * GET /patients/stats
   */
  async getPatientStats(params?: {
    nurse_id?: string;
    period?: "week" | "month" | "year";
  }): Promise<{
    total_patients: number;
    new_patients_this_month: number;
    average_age: number;
    gender_distribution: { male: number; female: number };
    age_distribution: Array<{ age_group: string; count: number }>;
    health_status_summary: {
      good: number;
      fair: number;
      poor: number;
    };
  }> {
    const response = await httpClient.get("/patients/stats", { params });
    return response.data;
  },

  // 건강 기록 관련 API
  /**
   * 환자의 건강 기록 목록 조회 API
   * GET /patients/:id/health-records
   */
  async getHealthRecords(
    patientId: string,
    params?: {
      limit?: number;
      offset?: number;
      from_date?: string;
      to_date?: string;
      sort?: "asc" | "desc";
    }
  ): Promise<HealthRecordResponseDto[]> {
    const response = await httpClient.get<HealthRecordResponseDto[]>(
      `/patients/${patientId}/health-records`,
      { params }
    );
    return response.data;
  },

  /**
   * 건강 기록 추가 API
   * POST /patients/:id/health-records
   */
  async addHealthRecord(
    patientId: string,
    recordData: CreateHealthRecordRequestDto
  ): Promise<HealthRecordResponseDto> {
    const response = await httpClient.post<HealthRecordResponseDto>(
      `/patients/${patientId}/health-records`,
      recordData
    );
    return response.data;
  },

  /**
   * 건강 기록 수정 API
   * PUT /health-records/:id
   */
  async updateHealthRecord(
    recordId: string,
    recordData: Partial<CreateHealthRecordRequestDto>
  ): Promise<HealthRecordResponseDto> {
    const response = await httpClient.put<HealthRecordResponseDto>(
      `/health-records/${recordId}`,
      recordData
    );
    return response.data;
  },

  /**
   * 건강 기록 삭제 API
   * DELETE /health-records/:id
   */
  async deleteHealthRecord(recordId: string): Promise<void> {
    await httpClient.delete(`/health-records/${recordId}`);
  },

  /**
   * 건강 기록 통계 조회 API
   * GET /patients/:id/health-records/stats
   */
  async getHealthRecordStats(
    patientId: string,
    params?: {
      period?: "week" | "month" | "year";
      metrics?: string[];
    }
  ): Promise<{
    blood_pressure: {
      average_systolic: number;
      average_diastolic: number;
      trend: "improving" | "stable" | "worsening";
    };
    blood_sugar: {
      average: number;
      trend: "improving" | "stable" | "worsening";
    };
    temperature: {
      average: number;
      trend: "normal" | "elevated";
    };
    record_count: number;
    latest_record_date: string;
  }> {
    const response = await httpClient.get(
      `/patients/${patientId}/health-records/stats`,
      { params }
    );
    return response.data;
  },

  /**
   * 환자 관찰 일지 조회 API
   */
  async getPatientObservationRecord(
    patientId: number
  ): Promise<GetObservationRecordResponseDto> {
    const response = await httpClient.get<GetObservationRecordResponseDto>(
      `/api/v1/observation-records/${patientId}`
    );
    return response.data;
  },

  /**
   * 환자 관찰 일지 목록 조회 API
   */
  async getPatientObservationRecords(
    patientId: number,
    params: {
      startDate?: string;
      endDate?: string;
    },
    paginationParams: OffsetPaginatedRequestParams
  ): Promise<OffsetPaginatedResponseDto<GetObservationRecordResponseDto[]>> {
    console.log("here");
    const response = await httpClient.get<
      OffsetPaginatedResponseDto<GetObservationRecordResponseDto[]>
    >(`/api/v1/observation-records/seniors/${patientId}/range`, {
      params: { ...params, ...paginationParams },
    });
    console.log("done");
    return response.data;
  },

  /**
   * 환자 관찰 일지 생성 API
   */
  async addPatientObservationRecord(
    patientId: number,
    data: AddObservationRecordRequestDto
  ): Promise<AddObservationRecordResponseDto> {
    const response = await httpClient.post<AddObservationRecordResponseDto>(
      `/significant/${patientId}`,
      data
    );
    return response.data;
  },

  /**
   * 환자 관찰 일지 수정 API
   */
  async updatePatientObservationRecord(
    recordId: number,
    data: UpdateObservationRecordRequestDto
  ): Promise<UpdateObservationRecordResponseDto> {
    const response = await httpClient.put<UpdateObservationRecordResponseDto>(
      `/api/v1/observation-records/${recordId}`,
      data
    );
    return response.data;
  },

  /**
   * 환자 관찰 일지 삭제 API
   */
  async deletePatientObservationRecord(
    recordId: number
  ): Promise<DeleteObservationRecordResponseDto> {
    const response =
      await httpClient.delete<DeleteObservationRecordResponseDto>(
        `/significant/${recordId}`
      );
    return response.data;
  },

  // 상담 일정 관련 API
  /**
   * 상담 일정 목록 조회 API
   * GET /consultations
   */
  async getConsultations(params?: {
    nurse_id?: string;
    patient_id?: string;
    date?: string;
    is_available?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponseDto<ConsultationScheduleResponseDto>> {
    const response = await httpClient.get<
      PaginatedResponseDto<ConsultationScheduleResponseDto>
    >("/consultations", { params });
    return response.data;
  },

  /**
   * 상담 일정 생성 API
   * POST /consultations
   */
  async createConsultation(
    consultationData: CreateConsultationScheduleRequestDto
  ): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.post<ConsultationScheduleResponseDto>(
      "/consultations",
      consultationData
    );
    return response.data;
  },

  /**
   * 상담 일정 수정 API
   * PUT /consultations/:id
   */
  async updateConsultation(
    consultationId: string,
    consultationData: Partial<CreateConsultationScheduleRequestDto>
  ): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.put<ConsultationScheduleResponseDto>(
      `/consultations/${consultationId}`,
      consultationData
    );
    return response.data;
  },

  /**
   * 상담 일정 삭제 API
   * DELETE /consultations/:id
   */
  async deleteConsultation(consultationId: string): Promise<void> {
    await httpClient.delete(`/consultations/${consultationId}`);
  },

  /**
   * 상담 예약 API
   * POST /consultations/:id/book
   */
  async bookConsultation(
    consultationId: string,
    bookingData: {
      patient_id: string;
      consultation_type?: string;
      notes?: string;
    }
  ): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.post<ConsultationScheduleResponseDto>(
      `/consultations/${consultationId}/book`,
      bookingData
    );
    return response.data;
  },

  /**
   * 상담 예약 취소 API
   * POST /consultations/:id/cancel
   */
  async cancelConsultation(
    consultationId: string
  ): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.post<ConsultationScheduleResponseDto>(
      `/consultations/${consultationId}/cancel`
    );
    return response.data;
  },

  /**
   * 간호사의 가용 시간 조회 API
   * GET /consultations/available-slots
   */
  async getAvailableSlots(params: { nurse_id: string; date: string }): Promise<
    Array<{
      time_slot: string;
      is_available: boolean;
      consultation_id?: string;
    }>
  > {
    const response = await httpClient.get("/consultations/available-slots", {
      params,
    });
    return response.data;
  },

  /**
   * 간호사 담당 환자 목록 조회 API
   * GET /api/v1/employees/seniors
   */
  async getSeniorEmployees(
    paginationParams: OffsetPaginatedRequestParams,
    searchParams?: {
      keyword?: string;
    }
  ) {
    const response = await httpClient.get<
      OffsetPaginatedResponseDto<SeniorEmployeeResponseDto[]>
    >("/api/v1/employees/seniors", {
      params: { ...searchParams, ...paginationParams },
    });
    return response.data;
  },

  /**
   * 모든 환자의 최근 관찰 기록 조회 API
   * GET /api/v1/observation-records/recent
   */
  async getRecentObservationRecord(): Promise<ObservationRecordResponseDto> {
    const response = await httpClient.get(`/api/v1/observation-records/recent`);
    return response.data.result;
  },
};
