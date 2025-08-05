import { httpClient } from '../../../../shared/infrastructure/api/httpClient'
import type { ObservationRecord } from '../../domain/ObservationRecord'
import type { 
  PatientResponseDto,
  CreatePatientRequestDto,
  UpdatePatientRequestDto,
  HealthRecordResponseDto,
  CreateHealthRecordRequestDto,
  ConsultationScheduleResponseDto,
  CreateConsultationScheduleRequestDto,
  PaginatedResponseDto,
  PatientDataDto,
  PatientListDto,
  MedicationScheduleDto
} from '../dto/PatientDto'

interface ApiResponse<T> {
  success: boolean
  message: string
  result: T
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
    const response = await httpClient.get<ApiResponse<PatientListDto[]>>('/api/v1/significant/recent')
    return response.data.result
  },

  /**
   * 특정 투약 스케줄 조회 API
   * GET /api/v1/medicationSchedules/{id}
   */
  async getMedicationSchedule(id: number): Promise<MedicationScheduleDto> {
    const response = await httpClient.get<ApiResponse<MedicationScheduleDto>>(`/api/v1/medicationSchedules/${id}`)
    return response.data.result
  },

  /**
   * 간호사 담당 환자들의 오늘 복약 스케줄 조회 API
   * GET /api/v1/medicationSchedules/today
   */
  async getTodayMedicationSchedules(): Promise<MedicationScheduleDto[]> {
    const response = await httpClient.get<ApiResponse<MedicationScheduleDto[]>>('/api/v1/medicationSchedules/today')
    return response.data.result
  },

  /**
   * 대시보드용 환자 데이터 조회 API
   * GET /patients/dashboard
   */
  async getPatientDataForDashboard(nurseId: string): Promise<PatientDataDto[]> {
    const response = await httpClient.get<PatientDataDto[]>(`/patients/dashboard`, {
      params: { nurse_id: nurseId }
    })
    return response.data
  },



  /**
   * 보호자용 환자 데이터 조회 API
   * GET /patients/guardian
   */
  async getPatientsForGuardian(guardianId: string): Promise<PatientDataDto[]> {
    const response = await httpClient.get<PatientDataDto[]>(`/patients/guardian`, {
      params: { guardian_id: guardianId }
    })
    return response.data
  },

  /**
   * 환자 목록 조회 API
   * GET /patients
   */
  async getPatients(params?: {
    nurse_id?: string
    page?: number
    limit?: number
    search?: string
    gender?: 'male' | 'female'
    age_min?: number
    age_max?: number
  }): Promise<PaginatedResponseDto<PatientResponseDto>> {
    const response = await httpClient.get<PaginatedResponseDto<PatientResponseDto>>('/patients', { params })
    return response.data
  },

  /**
   * 특정 환자 조회 API
   * GET /patients/:id
   */
  async getPatient(patientId: string): Promise<PatientResponseDto> {
    const response = await httpClient.get<PatientResponseDto>(`/patients/${patientId}`)
    return response.data
  },

  /**
   * 환자 생성 API
   * POST /patients
   */
  async createPatient(patientData: CreatePatientRequestDto): Promise<PatientResponseDto> {
    const response = await httpClient.post<PatientResponseDto>('/patients', patientData)
    return response.data
  },

  /**
   * 환자 정보 업데이트 API
   * PUT /patients/:id
   */
  async updatePatient(patientId: string, patientData: UpdatePatientRequestDto): Promise<PatientResponseDto> {
    const response = await httpClient.put<PatientResponseDto>(`/patients/${patientId}`, patientData)
    return response.data
  },

  /**
   * 환자 삭제 API
   * DELETE /patients/:id
   */
  async deletePatient(patientId: string): Promise<void> {
    await httpClient.delete(`/patients/${patientId}`)
  },

  /**
   * 환자 검색 API
   * GET /patients/search
   */
  async searchPatients(params: {
    q: string
    nurse_id?: string
    limit?: number
  }): Promise<PatientResponseDto[]> {
    const response = await httpClient.get<PatientResponseDto[]>('/patients/search', { params })
    return response.data
  },

  /**
   * 환자 통계 조회 API
   * GET /patients/stats
   */
  async getPatientStats(params?: {
    nurse_id?: string
    period?: 'week' | 'month' | 'year'
  }): Promise<{
    total_patients: number
    new_patients_this_month: number
    average_age: number
    gender_distribution: { male: number; female: number }
    age_distribution: Array<{ age_group: string; count: number }>
    health_status_summary: {
      good: number
      fair: number
      poor: number
    }
  }> {
    const response = await httpClient.get('/patients/stats', { params })
    return response.data
  },

  // 건강 기록 관련 API
  /**
   * 환자의 건강 기록 목록 조회 API
   * GET /patients/:id/health-records
   */
  async getHealthRecords(patientId: string, params?: {
    limit?: number
    offset?: number
    from_date?: string
    to_date?: string
    sort?: 'asc' | 'desc'
  }): Promise<HealthRecordResponseDto[]> {
    const response = await httpClient.get<HealthRecordResponseDto[]>(
      `/patients/${patientId}/health-records`, 
      { params }
    )
    return response.data
  },

  /**
   * 건강 기록 추가 API
   * POST /patients/:id/health-records
   */
  async addHealthRecord(patientId: string, recordData: CreateHealthRecordRequestDto): Promise<HealthRecordResponseDto> {
    const response = await httpClient.post<HealthRecordResponseDto>(
      `/patients/${patientId}/health-records`,
      recordData
    )
    return response.data
  },

  /**
   * 건강 기록 수정 API
   * PUT /health-records/:id
   */
  async updateHealthRecord(recordId: string, recordData: Partial<CreateHealthRecordRequestDto>): Promise<HealthRecordResponseDto> {
    const response = await httpClient.put<HealthRecordResponseDto>(`/health-records/${recordId}`, recordData)
    return response.data
  },

  /**
   * 건강 기록 삭제 API
   * DELETE /health-records/:id
   */
  async deleteHealthRecord(recordId: string): Promise<void> {
    await httpClient.delete(`/health-records/${recordId}`)
  },

  /**
   * 건강 기록 통계 조회 API
   * GET /patients/:id/health-records/stats
   */
  async getHealthRecordStats(patientId: string, params?: {
    period?: 'week' | 'month' | 'year'
    metrics?: string[]
  }): Promise<{
    blood_pressure: {
      average_systolic: number
      average_diastolic: number
      trend: 'improving' | 'stable' | 'worsening'
    }
    blood_sugar: {
      average: number
      trend: 'improving' | 'stable' | 'worsening'
    }
    temperature: {
      average: number
      trend: 'normal' | 'elevated'
    }
    record_count: number
    latest_record_date: string
  }> {
    const response = await httpClient.get(`/patients/${patientId}/health-records/stats`, { params })
    return response.data
  },

  /**
   * 환자 관찰 일지 조회 API
   */
  // TODO: kykint: 엔티티 대신 DTO로 교체, 페이지네이션 요청 및 응답 DTO 적용
  async getPatientObservationRecords(patientId: number, params?: {
    page?: number
    size?: number
    fromDate?: string
    toDate?: string
    sortDirection?: 'ASC' | 'DESC'
  }): Promise<ObservationRecord[]> {   
    
    // 샘플 데이터
    const mockRecords: ObservationRecord[] = [
      {
        id: 1,
        content:
          "환자 상태 양호. 혈압 120/80, 맥박 72회/분. 식사량 정상, 수면 패턴 안정적.",
        date: new Date("2024-01-15 14:30:00"),
        type: "normal",
      },
      {
        id: 2,
        content: "체온 37.8도로 약간 상승. 감기 증상 의심. 의사 상담 필요.",
        date: new Date("2024-01-14 16:45:00"),
        type: "warning",
      },
      {
        id: 3,
        content: "혈압 160/95로 급격히 상승. 두통 호소. 즉시 의료진 호출.",
        date: new Date("2024-01-13 09:15:00"),
        type: "danger",
      },
      {
        id: 4,
        content: "복용 약물 부작용 없음. 혈당 수치 정상 범위 유지.",
        date: new Date("2024-01-12 11:20:00"),
        type: "normal",
      },
      {
        id: 5,
        content: "야간 수면 중 호흡 곤란 증상. 산소포화도 92%로 저하.",
        date: new Date("2024-01-11 23:30:00"),
        type: "warning",
      },
      {
        id: 6,
        content: "복통 심화. 복부 압통 양성. 외과 상담 요청.",
        date: new Date("2024-01-10 15:45:00"),
        type: "danger",
      },
      {
        id: 7,
        content: "정기 검사 결과 양호. 모든 지표 정상 범위.",
        date: new Date("2024-01-09 10:00:00"),
        type: "normal",
      },
      {
        id: 8,
        content: "식욕 부진 지속. 영양사 상담 후 식단 조정.",
        date: new Date("2024-01-08 13:20:00"),
        type: "warning",
      },
      {
        id: 9,
        content:
          "환자 상태 양호. 혈압 120/80, 맥박 72회/분. 식사량 정상, 수면 패턴 안정적.",
        date: new Date("2024-01-15 14:30:00"),
        type: "normal",
      },
      {
        id: 10,
        content: "체온 37.8도로 약간 상승. 감기 증상 의심. 의사 상담 필요.",
        date: new Date("2024-01-14 16:45:00"),
        type: "warning",
      },
      {
        id: 11,
        content: "혈압 160/95로 급격히 상승. 두통 호소. 즉시 의료진 호출.",
        date: new Date("2024-01-13 09:15:00"),
        type: "danger",
      },
      {
        id: 12,
        content: "복용 약물 부작용 없음. 혈당 수치 정상 범위 유지.",
        date: new Date("2024-01-12 11:20:00"),
        type: "normal",
      },
      {
        id: 13,
        content: "야간 수면 중 호흡 곤란 증상. 산소포화도 92%로 저하.",
        date: new Date("2024-01-11 23:30:00"),
        type: "warning",
      },
      {
        id: 14,
        content: "복통 심화. 복부 압통 양성. 외과 상담 요청.",
        date: new Date("2024-01-10 15:45:00"),
        type: "danger",
      },
      {
        id: 15,
        content: "정기 검사 결과 양호. 모든 지표 정상 범위.",
        date: new Date("2024-01-09 10:00:00"),
        type: "normal",
      },
      {
        id: 16,
        content: "식욕 부진 지속. 영양사 상담 후 식단 조정.",
        date: new Date("2024-01-08 13:20:00"),
        type: "warning",
      },
    ];

    await new Promise((resolve) => setTimeout(resolve, 500));
    return mockRecords;
  },

  /**
   * 환자 관찰 일지 등록 API
   */
  // TODO: kykint: 실제 API 호출로 변경
  async addPatientObservationRecord(patientId: number, data: ObservationRecord): Promise<ObservationRecord> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return data;
  },

  /**
   * 환자 관찰 일지 수정 API
   */
  // TODO: kykint: 실제 API 호출로 변경
  async updatePatientObservationRecord(patientId: number, recordId: number, data: ObservationRecord): Promise<ObservationRecord> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return data;
  },

  /**
   * 환자 관찰 일지 삭제 API
   */
  // TODO: kykint: 실제 API 호출로 변경
  async deletePatientObservationRecord(patientId: number, recordId: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 500));
  },

  // 상담 일정 관련 API
  /**
   * 상담 일정 목록 조회 API
   * GET /consultations
   */
  async getConsultations(params?: {
    nurse_id?: string
    patient_id?: string
    date?: string
    is_available?: boolean
    page?: number
    limit?: number
  }): Promise<PaginatedResponseDto<ConsultationScheduleResponseDto>> {
    const response = await httpClient.get<PaginatedResponseDto<ConsultationScheduleResponseDto>>('/consultations', { params })
    return response.data
  },

  /**
   * 상담 일정 생성 API
   * POST /consultations
   */
  async createConsultation(consultationData: CreateConsultationScheduleRequestDto): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.post<ConsultationScheduleResponseDto>('/consultations', consultationData)
    return response.data
  },

  /**
   * 상담 일정 수정 API
   * PUT /consultations/:id
   */
  async updateConsultation(consultationId: string, consultationData: Partial<CreateConsultationScheduleRequestDto>): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.put<ConsultationScheduleResponseDto>(`/consultations/${consultationId}`, consultationData)
    return response.data
  },

  /**
   * 상담 일정 삭제 API
   * DELETE /consultations/:id
   */
  async deleteConsultation(consultationId: string): Promise<void> {
    await httpClient.delete(`/consultations/${consultationId}`)
  },

  /**
   * 상담 예약 API
   * POST /consultations/:id/book
   */
  async bookConsultation(consultationId: string, bookingData: {
    patient_id: string
    consultation_type?: string
    notes?: string
  }): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.post<ConsultationScheduleResponseDto>(
      `/consultations/${consultationId}/book`,
      bookingData
    )
    return response.data
  },

  /**
   * 상담 예약 취소 API
   * POST /consultations/:id/cancel
   */
  async cancelConsultation(consultationId: string): Promise<ConsultationScheduleResponseDto> {
    const response = await httpClient.post<ConsultationScheduleResponseDto>(`/consultations/${consultationId}/cancel`)
    return response.data
  },

  /**
   * 간호사의 가용 시간 조회 API
   * GET /consultations/available-slots
   */
  async getAvailableSlots(params: {
    nurse_id: string
    date: string
  }): Promise<Array<{
    time_slot: string
    is_available: boolean
    consultation_id?: string
  }>> {
    const response = await httpClient.get('/consultations/available-slots', { params })
    return response.data
  }
}

/**
 * API 응답 예시:
 * 
 * Patient Response:
 * {
 *   "id": "patient-123",
 *   "name": "김환자",
 *   "age": 65,
 *   "gender": "male",
 *   "phone_number": "010-1234-5678",
 *   "address": "서울시 강남구",
 *   "nurse_id": "nurse-456",
 *   "created_at": "2024-01-15T00:00:00Z",
 *   "updated_at": "2024-01-20T00:00:00Z",
 *   "emergency_contact": "010-1234-9999",
 *   "medical_history": ["고혈압", "당뇨"],
 *   "allergies": ["페니실린"]
 * }
 * 
 * Health Record Response:
 * {
 *   "id": "record-789",
 *   "patient_id": "patient-123",
 *   "blood_pressure_systolic": 130,
 *   "blood_pressure_diastolic": 85,
 *   "blood_sugar": 120,
 *   "temperature": 36.5,
 *   "recorded_at": "2024-01-20T09:00:00Z",
 *   "recorded_by": "nurse-456",
 *   "notes": "정상 범위"
 * }
 * 
 * Consultation Schedule Response:
 * {
 *   "id": "consultation-101",
 *   "nurse_id": "nurse-456",
 *   "date": "2024-01-25",
 *   "time_slot": "10:00-10:30",
 *   "is_available": false,
 *   "patient_id": "patient-123",
 *   "patient_name": "김환자",
 *   "consultation_type": "정기 상담",
 *   "notes": "혈압 관리 상담",
 *   "created_at": "2024-01-20T00:00:00Z",
 *   "updated_at": "2024-01-20T00:00:00Z"
 * }
 */ 