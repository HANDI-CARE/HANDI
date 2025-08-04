import { httpClient } from '../../../../shared/infrastructure/api/httpClient'
import type { HospitalDto, HospitalTypeDto, CreateHospitalRequestDto, UpdateHospitalRequestDto } from '../dto/HospitalDto'

export const hospitalApi = {
  /**
   * 병원 일정 목록 조회
   */
  getHospitals: async (nurseId: string): Promise<HospitalDto[]> => {
    const response = await httpClient.get(`/hospitals?nurseId=${nurseId}`)
    return response.data
  },

  /**
   * 보호자용 병원 일정 목록 조회
   */
  getHospitalsForGuardian: async (guardianId: string): Promise<HospitalDto[]> => {
    const response = await httpClient.get(`/hospitals/guardian?guardianId=${guardianId}`)
    return response.data
  },

  /**
   * 병원 일정 상세 조회
   */
  getHospital: async (hospitalId: string): Promise<HospitalDto> => {
    const response = await httpClient.get(`/hospitals/${hospitalId}`)
    return response.data
  },

  /**
   * 병원 일정 생성
   */
  createHospital: async (data: CreateHospitalRequestDto): Promise<HospitalDto> => {
    const response = await httpClient.post('/hospitals', data)
    return response.data
  },

  /**
   * 병원 일정 수정
   */
  updateHospital: async (hospitalId: string, data: UpdateHospitalRequestDto): Promise<HospitalDto> => {
    const response = await httpClient.put(`/hospitals/${hospitalId}`, data)
    return response.data
  },

  /**
   * 병원 일정 삭제
   */
  deleteHospital: async (hospitalId: string): Promise<void> => {
    await httpClient.delete(`/hospitals/${hospitalId}`)
  },

  /**
   * 병원 일정 완료 처리
   */
  completeHospital: async (hospitalId: string): Promise<HospitalDto> => {
    const response = await httpClient.patch(`/hospitals/${hospitalId}/complete`)
    return response.data
  }
} 