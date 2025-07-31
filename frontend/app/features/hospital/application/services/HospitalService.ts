import type { Hospital, HospitalType } from '../../domain/Hospital'
import type { CreateHospitalRequest, UpdateHospitalRequest } from '../../domain/Hospital'
import { hospitalApi } from '../../infrastructure/api/hospitalApi'

export class HospitalService {
  private readonly basePath = '/hospitals'
  
  // 싱글톤 인스턴스
  private static instance: HospitalService | null = null
  
  // 싱글톤 인스턴스 반환
  public static getInstance(): HospitalService {
    if (!HospitalService.instance) {
      HospitalService.instance = new HospitalService()
    }
    return HospitalService.instance
  }
  
  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 병원 일정 목록 조회 (HospitalType 형태로 반환)
   */
  async getHospitalsForDashboard(nurseId: string): Promise<HospitalType[]> {
    try {
      const response = await hospitalApi.getHospitals(nurseId)
      return response.map(dto => this.mapDtoToHospitalType(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Hospitals API not available, using mock data')
      return this.getMockHospitals().map(hospital => this.mapEntityToHospitalType(hospital))
    }
  }

  /**
   * 병원 일정 목록 조회 (기존 Hospital 형태로 반환)
   */
  async getHospitals(nurseId: string): Promise<Hospital[]> {
    try {
      const response = await hospitalApi.getHospitals(nurseId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Hospitals API not available, using mock data')
      return this.getMockHospitals()
    }
  }

  /**
   * 병원 일정 상세 조회
   */
  async getHospital(hospitalId: string): Promise<Hospital> {
    try {
      const response = await hospitalApi.getHospital(hospitalId)
      return this.mapDtoToEntity(response)
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Hospital API not available, using mock data')
      const mockHospitals = this.getMockHospitals()
      const mockHospital = mockHospitals.find(h => h.id === hospitalId) || mockHospitals[0]
      return mockHospital
    }
  }

  /**
   * 병원 일정 완료 처리
   */
  async completeHospital(hospitalId: string): Promise<Hospital> {
    try {
      const response = await hospitalApi.completeHospital(hospitalId)
      return this.mapDtoToEntity(response)
    } catch (error) {
      throw new Error('Failed to complete hospital schedule')
    }
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: any): Hospital {
    return {
      id: dto.id,
      patientName: dto.patientName,
      hospital: dto.hospital,
      department: dto.department,
      doctor: dto.doctor,
      dateTime: dto.dateTime,
      status: dto.status,
      note: dto.note
    }
  }

  /**
   * DTO를 HospitalType으로 변환
   */
  private mapDtoToHospitalType(dto: any): HospitalType {
    return {
      id: dto.id,
      patientName: dto.patientName,
      hospital: dto.hospital,
      department: dto.department,
      doctor: dto.doctor,
      dateTime: dto.dateTime,
      status: dto.status,
      note: dto.note
    }
  }

  /**
   * Entity를 HospitalType으로 변환
   */
  private mapEntityToHospitalType(entity: Hospital): HospitalType {
    return {
      id: entity.id,
      patientName: entity.patientName,
      hospital: entity.hospital,
      department: entity.department,
      doctor: entity.doctor,
      dateTime: entity.dateTime,
      status: entity.status,
      note: entity.note
    }
  }

  /**
   * Mock 데이터 생성
   */
  private getMockHospitals(): Hospital[] {
    return [
      {
        id: '1',
        patientName: '김할머니',
        hospital: '서울대병원',
        department: '내분비내과',
        doctor: '김의사',
        dateTime: '2024-01-15T10:00:00Z',
        status: '주의',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.'
      },
      {
        id: '2',
        patientName: '박할아버지',
        hospital: '연세대병원',
        department: '심장내과',
        doctor: '박의사',
        dateTime: '2024-01-15T14:00:00Z',
        status: '양호',
        note: '혈압이 안정적으로 유지되고 있습니다.'
      },
      {
        id: '3',
        patientName: '이할머니',
        hospital: '삼성서울병원',
        department: '정형외과',
        doctor: '이의사',
        dateTime: '2024-01-16T11:00:00Z',
        status: '위험',
        note: '관절 통증이 심하여 즉시 의료진 상담이 필요합니다.'
      },
      {
        id: '4',
        patientName: '최할아버지',
        hospital: '고려대병원',
        department: '신경과',
        doctor: '최의사',
        dateTime: '2024-01-17T09:00:00Z',
        status: '주의',
        note: '기억력 저하가 관찰되어 모니터링이 필요합니다.'
      },
      {
        id: '5',
        patientName: '정할머니',
        hospital: '성균관대병원',
        department: '호흡기내과',
        doctor: '정의사',
        dateTime: '2024-01-18T15:00:00Z',
        status: '양호',
        note: '호흡이 정상적으로 유지되고 있습니다.'
      },
      {
        id: '6',
        patientName: '한할아버지',
        hospital: '경희대병원',
        department: '신경외과',
        doctor: '한의사',
        dateTime: '2024-01-19T13:00:00Z',
        status: '위험',
        note: '두통이 심각하여 즉시 검사가 필요합니다.'
      },
      {
        id: '7',
        patientName: '윤할머니',
        hospital: '중앙대병원',
        department: '내분비내과',
        doctor: '윤의사',
        dateTime: '2024-01-20T10:30:00Z',
        status: '양호',
        note: '혈당이 안정적으로 관리되고 있습니다.'
      },
      {
        id: '8',
        patientName: '임할아버지',
        hospital: '한양대병원',
        department: '순환기내과',
        doctor: '임의사',
        dateTime: '2024-01-21T14:30:00Z',
        status: '주의',
        note: '혈압이 다소 높아 약물 조정이 필요할 수 있습니다.'
      },
      {
        id: '9',
        patientName: '강할머니',
        hospital: '부산대병원',
        department: '내분비내과',
        doctor: '강의사',
        dateTime: '2024-01-22T09:00:00Z',
        status: '위험',
        note: '혈당이 매우 높아 즉시 조치가 필요합니다.'
      },
      {
        id: '10',
        patientName: '조할아버지',
        hospital: '전남대병원',
        department: '심장내과',
        doctor: '조의사',
        dateTime: '2024-01-23T11:00:00Z',
        status: '양호',
        note: '심장 기능이 안정적으로 유지되고 있습니다.'
      }
    ]
  }
} 