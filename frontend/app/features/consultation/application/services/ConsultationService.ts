import type { Consultation, ConsultationType } from '../../domain/Consultation'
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
   * 상담 일정 목록 조회 (ConsultationType 형태로 반환)
   */
  async getConsultationsForDashboard(nurseId: string): Promise<ConsultationType[]> {
    try {
      const response = await consultationApi.getConsultations(nurseId)
      return response.map(dto => this.mapDtoToConsultationType(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Consultations API not available, using mock data')
      return this.getMockConsultations().map(consultation => this.mapEntityToConsultationType(consultation))
    }
  }

  /**
   * 상담 일정 목록 조회 (기존 Consultation 형태로 반환)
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
   * DTO를 ConsultationType으로 변환
   */
  private mapDtoToConsultationType(dto: any): ConsultationType {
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
   * Entity를 ConsultationType으로 변환
   */
  private mapEntityToConsultationType(entity: Consultation): ConsultationType {
    return {
      id: entity.id,
      patientName: entity.patientName,
      topic: entity.topic,
      guardian: entity.guardian,
      dateTime: entity.dateTime,
      status: entity.status,
      note: entity.note
    }
  }

  /**
   * Mock 데이터 생성
   */
  private getMockConsultations(): Consultation[] {
    return [
      {
        id: '1',
        patientName: '김할머니',
        topic: '당뇨 관리',
        guardian: '김아들',
        dateTime: '2024-01-15T10:00:00Z',
        status: '주의',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.'
      },
      {
        id: '2',
        patientName: '박할아버지',
        topic: '혈압 관리',
        guardian: '박달',
        dateTime: '2024-01-15T14:00:00Z',
        status: '양호',
        note: '혈압이 안정적으로 유지되고 있습니다.'
      },
      {
        id: '3',
        patientName: '이할머니',
        topic: '관절염 관리',
        guardian: '이아들',
        dateTime: '2024-01-16T11:00:00Z',
        status: '위험',
        note: '관절 통증이 심하여 즉시 의료진 상담이 필요합니다.'
      },
      {
        id: '4',
        patientName: '최할아버지',
        topic: '심장질환 관리',
        guardian: '최딸',
        dateTime: '2024-01-17T09:00:00Z',
        status: '주의',
        note: '심박수가 불규칙하여 모니터링이 필요합니다.'
      },
      {
        id: '5',
        patientName: '정할머니',
        topic: '호흡기 관리',
        guardian: '정아들',
        dateTime: '2024-01-18T15:00:00Z',
        status: '양호',
        note: '호흡이 정상적으로 유지되고 있습니다.'
      },
      {
        id: '6',
        patientName: '한할아버지',
        topic: '치매 관리',
        guardian: '한딸',
        dateTime: '2024-01-19T13:00:00Z',
        status: '위험',
        note: '기억력 저하가 심각하여 전문의 상담이 필요합니다.'
      },
      {
        id: '7',
        patientName: '윤할머니',
        topic: '당뇨 관리',
        guardian: '윤아들',
        dateTime: '2024-01-20T10:30:00Z',
        status: '양호',
        note: '혈당이 안정적으로 관리되고 있습니다.'
      },
      {
        id: '8',
        patientName: '임할아버지',
        topic: '고혈압 관리',
        guardian: '임딸',
        dateTime: '2024-01-21T14:30:00Z',
        status: '주의',
        note: '혈압이 다소 높아 약물 조정이 필요할 수 있습니다.'
      },
      {
        id: '9',
        patientName: '강할머니',
        topic: '당뇨 관리',
        guardian: '강아들',
        dateTime: '2024-01-22T09:00:00Z',
        status: '위험',
        note: '혈당이 매우 높아 즉시 조치가 필요합니다.'
      },
      {
        id: '10',
        patientName: '조할아버지',
        topic: '심장질환 관리',
        guardian: '조딸',
        dateTime: '2024-01-23T11:00:00Z',
        status: '양호',
        note: '심장 기능이 안정적으로 유지되고 있습니다.'
      }
    ]
  }
} 