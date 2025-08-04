import type { Hospital } from '../../domain/Hospital'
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
   * 병원 일정 목록 조회
   */
  async getHospitals(nurseId: string): Promise<Hospital[]> {
    try {
      const response = await hospitalApi.getHospitals(nurseId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Hospitals API not available, using mock data')
      // 현재는 모든 mock 데이터 반환 (실제로는 nurseId로 필터링)
      return this.getMockHospitals()
    }
  }

  /**
   * 보호자용 병원 일정 목록 조회
   */
  async getHospitalsForGuardian(guardianId: string): Promise<Hospital[]> {
    try {
      const response = await hospitalApi.getHospitalsForGuardian(guardianId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Hospitals for guardian API not available, using mock data')
      return this.getMockGuardianHospitals()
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
   * Mock 데이터 생성
   */
  private getMockHospitals(): Hospital[] {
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
        hospital: '서울대병원',
        department: '내분비내과',
        doctor: '김의사',
        dateTime: `${todayStr}T09:30:00+09:00`,
        status: '주의',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.'
      },
      {
        id: '2',
        patientName: '이할머니',
        hospital: '연세대병원',
        department: '정형외과',
        doctor: '박의사',
        dateTime: `${todayStr}T11:00:00+09:00`,
        status: '양호',
        note: '관절 상태가 안정적으로 유지되고 있습니다.'
      },
      {
        id: '3',
        patientName: '박할아버지',
        hospital: '삼성서울병원',
        department: '심장내과',
        doctor: '이의사',
        dateTime: `${todayStr}T14:00:00+09:00`,
        status: '위험',
        note: '혈압이 높아 즉시 의료진 상담이 필요합니다.'
      },
      {
        id: '4',
        patientName: '최환자',
        hospital: '고려대병원',
        department: '호흡기내과',
        doctor: '최의사',
        dateTime: `${todayStr}T16:30:00+09:00`,
        status: '주의',
        note: '호흡이 다소 불안정하여 모니터링이 필요합니다.'
      },
      {
        id: '5',
        patientName: '정환자',
        hospital: '성균관대병원',
        department: '소화기내과',
        doctor: '정의사',
        dateTime: `${todayStr}T17:30:00+09:00`,
        status: '양호',
        note: '소화 기능이 정상적으로 유지되고 있습니다.'
      }
    ]
  }

  /**
   * Mock 보호자용 병원 일정 데이터 생성
   */
  private getMockGuardianHospitals(): Hospital[] {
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
        hospital: '서울대병원',
        department: '내분비내과',
        doctor: '김의사',
        dateTime: `${todayStr}T09:30:00+09:00`,
        status: '주의',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.'
      },
      {
        id: '2',
        patientName: '이할머니',
        hospital: '연세대병원',
        department: '정형외과',
        doctor: '박의사',
        dateTime: `${todayStr}T11:00:00+09:00`,
        status: '양호',
        note: '관절 상태가 안정적으로 유지되고 있습니다.'
      },
      {
        id: '3',
        patientName: '박할아버지',
        hospital: '삼성서울병원',
        department: '심장내과',
        doctor: '이의사',
        dateTime: `${todayStr}T14:00:00+09:00`,
        status: '위험',
        note: '혈압이 높아 즉시 의료진 상담이 필요합니다.'
      }
    ]
  }
} 