import { httpClient } from '../../../../shared/infrastructure/api/httpClient'
import type { ConsultationDto, ConsultationTypeDto, CreateConsultationRequestDto, UpdateConsultationRequestDto } from '../dto/ConsultationDto'

export const consultationApi = {
  /**
   * 상담 일정 목록 조회
   */
  async getConsultations(nurseId: string): Promise<ConsultationDto[]> {
    const response = await httpClient.get<ConsultationDto[]>('/consultations', { params: { nurse_id: nurseId } })
    return response.data
  },

  /**
   * 보호자용 상담 일정 목록 조회
   */
  async getConsultationsForGuardian(guardianId: string): Promise<ConsultationDto[]> {
    const response = await httpClient.get<ConsultationDto[]>('/consultations/guardian', { params: { guardian_id: guardianId } })
    return response.data
  },

  /**
   * 상담 일정 상세 조회
   */
  async getConsultation(consultationId: string): Promise<ConsultationDto> {
    const response = await httpClient.get<ConsultationDto>(`/consultations/${consultationId}`)
    return response.data
  },

  /**
   * 상담 일정 생성
   */
  async createConsultation(data: CreateConsultationRequestDto): Promise<ConsultationDto> {
    const response = await httpClient.post<ConsultationDto>('/consultations', data)
    return response.data
  },

  /**
   * 상담 일정 수정
   */
  async updateConsultation(consultationId: string, data: UpdateConsultationRequestDto): Promise<ConsultationDto> {
    const response = await httpClient.put<ConsultationDto>(`/consultations/${consultationId}`, data)
    return response.data
  },

  /**
   * 상담 일정 삭제
   */
  async deleteConsultation(consultationId: string): Promise<void> {
    await httpClient.delete(`/consultations/${consultationId}`)
  },

  /**
   * 상담 일정 완료 처리
   */
  async completeConsultation(consultationId: string): Promise<ConsultationDto> {
    const response = await httpClient.patch<ConsultationDto>(`/consultations/${consultationId}/complete`)
    return response.data
  }
} 