import type { Consultation } from '../../domain/Consultation'
import type { CreateConsultationRequest, UpdateConsultationRequest } from '../../domain/Consultation'
import { consultationApi } from '../../infrastructure/api/consultationApi'

export class ConsultationService {
  private readonly basePath = '/consultations'
  
  // 싱글톤 인스턴스
  private static instance: ConsultationService | null = null
  
  // 싱글톤 인스턴스 반환
  public static getInstance(): ConsultationService {
    if (!ConsultationService.instance) {
      ConsultationService.instance = new ConsultationService()
    }
    return ConsultationService.instance
  }
  
  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 상담 일정 목록 조회
   */
  async getConsultations(nurseId: string): Promise<Consultation[]> {
    try {
      const response = await consultationApi.getConsultations(nurseId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Consultations API not available, using mock data')
      return this.getMockConsultations()
    }
  }

  /**
   * 보호자용 상담 일정 목록 조회
   */
  async getConsultationsForGuardian(guardianId: string): Promise<Consultation[]> {
    try {
      const response = await consultationApi.getConsultationsForGuardian(guardianId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Consultations for guardian API not available, using mock data')
      return this.getMockGuardianConsultations()
    }
  }

  /**
   * 상담 일정 상세 조회
   */
  async getConsultation(consultationId: string): Promise<Consultation> {
    try {
      const response = await consultationApi.getConsultation(consultationId)
      return this.mapDtoToEntity(response)
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Consultation API not available, using mock data')
      const mockConsultations = this.getMockConsultations()
      const mockConsultation = mockConsultations.find(c => c.id === consultationId) || mockConsultations[0]
      return mockConsultation
    }
  }

  /**
   * 상담 일정 완료 처리
   */
  async completeConsultation(consultationId: string): Promise<Consultation> {
    try {
      const response = await consultationApi.completeConsultation(consultationId)
      return this.mapDtoToEntity(response)
    } catch (error) {
      throw new Error('Failed to complete consultation')
    }
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: any): Consultation {
    return {
      id: dto.id,
      patientName: dto.patientName,
      topic: dto.topic,
      guardian: dto.guardian,
      dateTime: dto.dateTime,
      status: dto.status,
      note: dto.note
    }
  }



  /**
   * Mock 데이터 생성
   */
  private getMockConsultations(): Consultation[] {
    const today = new Date()
    // 한국 시간으로 오늘 날짜 생성
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const todayStr = `${year}-${month}-${day}`
    
    return [
      {
        id: '1',
        patientName: '김환자',
        topic: '당뇨 관리 상담',
        guardian: '김아들',
        dateTime: `${todayStr}T10:00:00+09:00`,
        status: '주의',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.'
      },
      {
        id: '2',
        patientName: '이할머니',
        topic: '관절염 관리 상담',
        guardian: '이딸',
        dateTime: `${todayStr}T13:00:00+09:00`,
        status: '양호',
        note: '관절 상태가 안정적으로 유지되고 있습니다.'
      },
      {
        id: '3',
        patientName: '박할아버지',
        topic: '혈압 관리 상담',
        guardian: '박아들',
        dateTime: `${todayStr}T15:00:00+09:00`,
        status: '위험',
        note: '혈압이 높아 즉시 의료진 상담이 필요합니다.'
      },
      {
        id: '4',
        patientName: '최환자',
        topic: '천식 관리 상담',
        guardian: '최딸',
        dateTime: `${todayStr}T16:30:00+09:00`,
        status: '주의',
        note: '호흡이 다소 불안정하여 모니터링이 필요합니다.'
      }
    ]
  }

  /**
   * Mock 보호자용 상담 일정 데이터 생성
   */
  private getMockGuardianConsultations(): Consultation[] {
    const today = new Date()
    // 한국 시간으로 오늘 날짜 생성
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')
    const todayStr = `${year}-${month}-${day}`
    
    return [
      {
        id: '1',
        patientName: '김환자',
        topic: '당뇨 관리 상담',
        guardian: '김아들',
        dateTime: `${todayStr}T10:00:00+09:00`,
        status: '주의',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.'
      },
      {
        id: '2',
        patientName: '이할머니',
        topic: '관절염 관리 상담',
        guardian: '이딸',
        dateTime: `${todayStr}T13:00:00+09:00`,
        status: '양호',
        note: '관절 상태가 안정적으로 유지되고 있습니다.'
      },
      {
        id: '3',
        patientName: '박할아버지',
        topic: '혈압 관리 상담',
        guardian: '박아들',
        dateTime: `${todayStr}T15:00:00+09:00`,
        status: '위험',
        note: '혈압이 높아 즉시 의료진 상담이 필요합니다.'
      }
    ]
  }
} 