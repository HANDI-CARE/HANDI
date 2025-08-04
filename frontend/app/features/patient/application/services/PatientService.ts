import { PatientMapper } from '../mappers/PatientMapper'
import type { Patient, HealthRecord, ConsultationSchedule, PatientData, HospitalScheduleData, ConsultationScheduleData } from '../../domain/Patient'
import type {
  CreatePatientRequestDto,
  UpdatePatientRequestDto,
  CreateHealthRecordRequestDto,
  PatientDataDto,
  HospitalScheduleDataDto,
  ConsultationScheduleDataDto
} from '../../infrastructure/dto/PatientDto'
import { patientApi } from '../../infrastructure/api/patientApi'

export class PatientService {
  private readonly basePath = '/patients'
  
  // 싱글톤 인스턴스
  private static instance: PatientService | null = null
  
  // 싱글톤 인스턴스 반환
  public static getInstance(): PatientService {
    if (!PatientService.instance) {
      PatientService.instance = new PatientService()
    }
    return PatientService.instance
  }
  
  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 대시보드용 환자 데이터 조회
   */
  async getPatientDataForDashboard(nurseId: string): Promise<PatientData[]> {
    // Mock nurse ID인 경우 바로 mock 데이터 반환
    if (nurseId === 'mock-nurse-id') {
      return this.getMockPatientData()
    }
    
    try {
      const response = await patientApi.getPatientDataForDashboard(nurseId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      console.warn('Patient dashboard API not available, using mock data')
      return this.getMockPatientData()
    }
  }

  /**
   * 대시보드용 병원 일정 데이터 조회
   */
  async getHospitalScheduleDataForDashboard(nurseId: string): Promise<HospitalScheduleData[]> {
    // Mock nurse ID인 경우 바로 mock 데이터 반환
    if (nurseId === 'mock-nurse-id') {
      return this.getMockHospitalScheduleData()
    }
    
    try {
      const response = await patientApi.getHospitalScheduleDataForDashboard(nurseId)
      return response.map(dto => this.mapHospitalScheduleDtoToEntity(dto))
    } catch (error) {
      console.warn('Hospital schedule dashboard API not available, using mock data')
      return this.getMockHospitalScheduleData()
    }
  }

  /**
   * 대시보드용 상담 일정 데이터 조회
   */
  async getConsultationScheduleData(nurseId: string): Promise<ConsultationScheduleData[]> {
    // Mock nurse ID인 경우 바로 mock 데이터 반환
    if (nurseId === 'mock-nurse-id') {
      return this.getMockConsultationScheduleData()
    }
    
    try {
      const response = await patientApi.getConsultationScheduleData(nurseId)
      return response.map(dto => this.mapConsultationScheduleDtoToEntity(dto))
    } catch (error) {
      console.warn('Consultation schedule dashboard API not available, using mock data')
      return this.getMockConsultationScheduleData()
    }
  }

  /**
   * Mock 환자 데이터 반환
   */
  private getMockPatientData(): PatientData[] {
    const mockPatientData: PatientDataDto[] = [
      {
        id: '1',
        name: '김환자',
        age: 65,
        diagnosis: '당뇨 관리',
        last_visit: '2025-01-02',
        status: '위험',
        note: '최근 혈당 수치가 높아 주의가 필요합니다.',
        medication_schedule: [
          {
            id: 'med-1-1',
            patient_id: '1',
            medication_name: '메트포르민',
            dosage: '500mg',
            frequency: '하루 2회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-1-2',
            patient_id: '1',
            medication_name: '메트포르민',
            dosage: '500mg',
            frequency: '하루 2회',
            time: '저녁 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-1-3',
            patient_id: '1',
            medication_name: '아스피린',
            dosage: '100mg',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '2',
        name: '이할머니',
        age: 78,
        diagnosis: '관절염 관리',
        last_visit: '2025-01-01',
        status: '주의',
        note: '관절 통증이 심해져서 약물 조정이 필요합니다.',
        medication_schedule: [
          {
            id: 'med-2-1',
            patient_id: '2',
            medication_name: '이부프로펜',
            dosage: '400mg',
            frequency: '하루 3회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-2-2',
            patient_id: '2',
            medication_name: '이부프로펜',
            dosage: '400mg',
            frequency: '하루 3회',
            time: '점심 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-2-3',
            patient_id: '2',
            medication_name: '이부프로펜',
            dosage: '400mg',
            frequency: '하루 3회',
            time: '저녁 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '3',
        name: '박할아버지',
        age: 72,
        diagnosis: '심장병 관리',
        last_visit: '2024-12-30',
        status: '양호',
        note: '혈압이 안정적으로 유지되고 있습니다.',
        medication_schedule: [
          {
            id: 'med-3-1',
            patient_id: '3',
            medication_name: '아스피린',
            dosage: '100mg',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-3-2',
            patient_id: '3',
            medication_name: '아테놀롤',
            dosage: '50mg',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '4',
        name: '최환자',
        age: 58,
        diagnosis: '천식 관리',
        last_visit: '2024-12-29',
        status: '주의',
        note: '기침이 심해져서 흡입기 사용법을 재교육했습니다.',
        medication_schedule: [
          {
            id: 'med-4-1',
            patient_id: '4',
            medication_name: '살부타몰',
            dosage: '흡입기',
            frequency: '필요시',
            time: '아침 전',
            is_required: false,
            is_completed: false
          },
          {
            id: 'med-4-2',
            patient_id: '4',
            medication_name: '부데소니드',
            dosage: '흡입기',
            frequency: '하루 2회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-4-3',
            patient_id: '4',
            medication_name: '부데소니드',
            dosage: '흡입기',
            frequency: '하루 2회',
            time: '저녁 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '5',
        name: '정환자',
        age: 45,
        diagnosis: '비만 관리',
        last_visit: '2024-12-28',
        status: '양호',
        note: '체중 감량이 순조롭게 진행되고 있습니다.',
        medication_schedule: [
          {
            id: 'med-5-1',
            patient_id: '5',
            medication_name: '비타민D',
            dosage: '1000IU',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: false,
            is_completed: false
          }
        ]
      }
    ]
    
    return mockPatientData.map(dto => this.mapDtoToEntity(dto))
  }

  /**
   * Mock 보호자용 환자 데이터 반환
   */
  private getMockGuardianPatientData(): PatientData[] {
    const mockGuardianPatientData: PatientDataDto[] = [
      {
        id: '1',
        name: '김환자',
        age: 65,
        diagnosis: '당뇨 관리',
        last_visit: '2025-01-02',
        status: '위험',
        note: '혈당 수치가 불안정하여 주의가 필요합니다.',
        medication_schedule: [
          {
            id: 'med-g1-1',
            patient_id: '1',
            medication_name: '메트포르민',
            dosage: '500mg',
            frequency: '하루 2회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-g1-2',
            patient_id: '1',
            medication_name: '메트포르민',
            dosage: '500mg',
            frequency: '하루 2회',
            time: '저녁 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '2',
        name: '이할머니',
        age: 78,
        diagnosis: '관절염 관리',
        last_visit: '2025-01-01',
        status: '주의',
        note: '관절 통증이 심해져서 약물 조정이 필요합니다.',
        medication_schedule: [
          {
            id: 'med-g2-1',
            patient_id: '2',
            medication_name: '이부프로펜',
            dosage: '400mg',
            frequency: '하루 3회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-g2-2',
            patient_id: '2',
            medication_name: '이부프로펜',
            dosage: '400mg',
            frequency: '하루 3회',
            time: '점심 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-g2-3',
            patient_id: '2',
            medication_name: '이부프로펜',
            dosage: '400mg',
            frequency: '하루 3회',
            time: '저녁 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '3',
        name: '박할아버지',
        age: 72,
        diagnosis: '심장병 관리',
        last_visit: '2024-12-30',
        status: '양호',
        note: '혈압이 안정적으로 유지되고 있습니다.',
        medication_schedule: [
          {
            id: 'med-g3-1',
            patient_id: '3',
            medication_name: '아스피린',
            dosage: '100mg',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-g3-2',
            patient_id: '3',
            medication_name: '아테놀롤',
            dosage: '50mg',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '4',
        name: '최환자',
        age: 58,
        diagnosis: '천식 관리',
        last_visit: '2024-12-29',
        status: '주의',
        note: '기침이 심해져서 흡입기 사용법을 재교육했습니다.',
        medication_schedule: [
          {
            id: 'med-g4-1',
            patient_id: '4',
            medication_name: '살부타몰',
            dosage: '흡입기',
            frequency: '필요시',
            time: '아침 전',
            is_required: false,
            is_completed: false
          },
          {
            id: 'med-g4-2',
            patient_id: '4',
            medication_name: '부데소니드',
            dosage: '흡입기',
            frequency: '하루 2회',
            time: '아침 후',
            is_required: true,
            is_completed: false
          },
          {
            id: 'med-g4-3',
            patient_id: '4',
            medication_name: '부데소니드',
            dosage: '흡입기',
            frequency: '하루 2회',
            time: '저녁 후',
            is_required: true,
            is_completed: false
          }
        ]
      },
      {
        id: '5',
        name: '정환자',
        age: 45,
        diagnosis: '비만 관리',
        last_visit: '2024-12-28',
        status: '양호',
        note: '체중 감량이 순조롭게 진행되고 있습니다.',
        medication_schedule: [
          {
            id: 'med-g5-1',
            patient_id: '5',
            medication_name: '비타민D',
            dosage: '1000IU',
            frequency: '하루 1회',
            time: '아침 후',
            is_required: false,
            is_completed: false
          }
        ]
      }
    ]

    return mockGuardianPatientData.map(dto => this.mapDtoToEntity(dto))
  }

  /**
   * Mock 병원 일정 데이터 반환
   */
  private getMockHospitalScheduleData(): HospitalScheduleData[] {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0] // YYYY-MM-DD 형식
    
    const mockHospitalScheduleData: HospitalScheduleDataDto[] = [
      {
        id: '1',
        patient_name: '김환자',
        hospital: '서울대병원',
        department: '내분비내과',
        date_time: `${todayStr} 09:00`
      },
      {
        id: '2',
        patient_name: '이할머니',
        hospital: '연세대병원',
        department: '정형외과',
        date_time: `${todayStr} 11:00`
      },
      {
        id: '3',
        patient_name: '박할아버지',
        hospital: '삼성서울병원',
        department: '심장내과',
        date_time: `${todayStr} 14:00`
      },
      {
        id: '4',
        patient_name: '최환자',
        hospital: '고려대병원',
        department: '호흡기내과',
        date_time: `${todayStr} 16:00`
      },
      {
        id: '5',
        patient_name: '정환자',
        hospital: '성균관대병원',
        department: '소화기내과',
        date_time: `${todayStr} 17:00`
      }
    ]
    
    return mockHospitalScheduleData.map(dto => this.mapHospitalScheduleDtoToEntity(dto))
  }

  /**
   * Mock 상담 일정 데이터 반환
   */
  private getMockConsultationScheduleData(): ConsultationScheduleData[] {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0] // YYYY-MM-DD 형식
    
    const mockConsultationScheduleData: ConsultationScheduleDataDto[] = [
      {
        id: '1',
        patient_name: '김환자',
        topic: '당뇨 관리 상담',
        guardian: '김아들',
        date_time: `${todayStr} 10:00`
      },
      {
        id: '2',
        patient_name: '이할머니',
        topic: '관절염 관리 상담',
        guardian: '이딸',
        date_time: `${todayStr} 13:00`
      },
      {
        id: '3',
        patient_name: '박할아버지',
        topic: '혈압 관리 상담',
        guardian: '박아들',
        date_time: `${todayStr} 15:00`
      },
      {
        id: '4',
        patient_name: '최환자',
        topic: '천식 관리 상담',
        guardian: '최딸',
        date_time: `${todayStr} 16:30`
      }
    ]
    
    return mockConsultationScheduleData.map(dto => this.mapConsultationScheduleDtoToEntity(dto))
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: PatientDataDto): PatientData {
    return {
      id: dto.id,
      name: dto.name,
      age: dto.age,
      diagnosis: dto.diagnosis,
      lastVisit: dto.last_visit,
      status: dto.status,
      note: dto.note,
      medicationSchedule: dto.medication_schedule?.map(med => ({
        id: med.id,
        patientId: med.patient_id,
        medicationName: med.medication_name,
        dosage: med.dosage,
        frequency: med.frequency,
        time: med.time,
        isRequired: med.is_required,
        isCompleted: med.is_completed,
        completedAt: med.completed_at ? new Date(med.completed_at) : undefined,
        notes: med.notes
      })) || []
    }
  }

  /**
   * 병원 일정 DTO를 Entity로 변환
   */
  private mapHospitalScheduleDtoToEntity(dto: HospitalScheduleDataDto): HospitalScheduleData {
    return {
      id: dto.id,
      patientName: dto.patient_name,
      hospital: dto.hospital,
      department: dto.department,
      dateTime: dto.date_time
    }
  }

  /**
   * 상담 일정 DTO를 Entity로 변환
   */
  private mapConsultationScheduleDtoToEntity(dto: ConsultationScheduleDataDto): ConsultationScheduleData {
    return {
      id: dto.id,
      patientName: dto.patient_name,
      topic: dto.topic,
      guardian: dto.guardian,
      dateTime: dto.date_time
    }
  }

  /**
   * 대시보드용 환자 데이터 조회 (간단한 정보)
   */
  async getPatientsForDashboard(nurseId?: string): Promise<PatientData[]> {
    try {
      const response = await patientApi.getPatientDataForDashboard(nurseId || 'mock-nurse-id')
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      console.warn('Patient dashboard API not available, using mock data')
      return this.getMockPatientData()
    }
  }

  /**
   * 보호자용 환자 데이터 조회
   */
  async getPatientsForGuardian(guardianId?: string): Promise<PatientData[]> {
    try {
      const response = await patientApi.getPatientsForGuardian(guardianId || 'mock-guardian-id')
      return response.map((dto: PatientDataDto) => this.mapDtoToEntity(dto))
    } catch (error) {
      console.warn('Patients for guardian API not available, using mock data')
      return this.getMockGuardianPatientData()
    }
  }

  /**
   * 환자 목록 조회
   */
  async getPatients(filters?: {
    nurseId?: string
    page?: number
    limit?: number
    search?: string
  }): Promise<{
    patients: Patient[]
    total: number
    page: number
    totalPages: number
  }> {
    try {
      const params: any = {}
      
      // 페이징 파라미터는 명시적으로 전달된 경우에만 포함
      if (filters?.page !== undefined) {
        params.page = filters.page
      }
      if (filters?.limit !== undefined) {
        params.limit = filters.limit
      }
      
      // 필터 파라미터들
      if (filters?.nurseId) {
        params.nurse_id = filters.nurseId
      }
      if (filters?.search) {
        params.search = filters.search
      }

      const response = await patientApi.getPatients(params)

      return {
        patients: response.data.map(dto => PatientMapper.toEntity(dto)),
        total: response.total,
        page: response.page,
        totalPages: response.total_pages
      }
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Patients API not available, using mock data')
      
      // 전체 환자 페이지 데이터
      const mockPatients: any[] = [
        {
          id: '1',
          name: '김환자웅',
          age: 65,
          gender: 'male',
          phone_number: '010-1234-5678',
          address: '서울시 강남구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-15').toISOString(),
          updated_at: new Date('2024-01-20').toISOString(),
          emergency_contact: '010-1234-9999',
          medical_history: ['고혈압', '당뇨'],
          allergies: ['페니실린']
        },
        {
          id: '2',
          name: '이할머니',
          age: 78,
          gender: 'female',
          phone_number: '010-9876-5432',
          address: '서울시 서초구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-10').toISOString(),
          updated_at: new Date('2024-01-18').toISOString(),
          emergency_contact: '010-9876-1111',
          medical_history: ['관절염'],
          allergies: []
        },
        {
          id: '3',
          name: '박할아버지',
          age: 72,
          gender: 'male',
          phone_number: '010-5555-1234',
          address: '서울시 송파구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-08').toISOString(),
          updated_at: new Date('2024-01-19').toISOString(),
          emergency_contact: '010-5555-9999',
          medical_history: ['심장병'],
          allergies: ['아스피린']
        },
        {
          id: '4',
          name: '최환자',
          age: 58,
          gender: 'female',
          phone_number: '010-7777-8888',
          address: '서울시 마포구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-12').toISOString(),
          updated_at: new Date('2024-01-21').toISOString(),
          emergency_contact: '010-7777-1111',
          medical_history: ['천식'],
          allergies: ['황사']
        },
        {
          id: '5',
          name: '정환자',
          age: 45,
          gender: 'male',
          phone_number: '010-9999-0000',
          address: '서울시 영등포구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-05').toISOString(),
          updated_at: new Date('2024-01-17').toISOString(),
          emergency_contact: '010-9999-2222',
          medical_history: ['비만'],
          allergies: []
        },
        {
          id: '6',
          name: '한환자',
          age: 68,
          gender: 'male',
          phone_number: '010-1111-2222',
          address: '서울시 강북구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-03').toISOString(),
          updated_at: new Date('2024-01-16').toISOString(),
          emergency_contact: '010-1111-3333',
          medical_history: ['고혈압'],
          allergies: ['항생제']
        },
        {
          id: '7',
          name: '조할머니',
          age: 82,
          gender: 'female',
          phone_number: '010-2222-3333',
          address: '서울시 노원구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-02').toISOString(),
          updated_at: new Date('2024-01-15').toISOString(),
          emergency_contact: '010-2222-4444',
          medical_history: ['치매'],
          allergies: []
        },
        {
          id: '8',
          name: '윤환자',
          age: 55,
          gender: 'female',
          phone_number: '010-3333-4444',
          address: '서울시 도봉구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-01').toISOString(),
          updated_at: new Date('2024-01-14').toISOString(),
          emergency_contact: '010-3333-5555',
          medical_history: ['갑상선질환'],
          allergies: ['요오드']
        },
        {
          id: '9',
          name: '임할아버지',
          age: 75,
          gender: 'male',
          phone_number: '010-4444-5555',
          address: '서울시 성북구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-30').toISOString(),
          updated_at: new Date('2024-01-13').toISOString(),
          emergency_contact: '010-4444-6666',
          medical_history: ['폐질환'],
          allergies: ['먼지']
        },
        {
          id: '10',
          name: '강환자',
          age: 62,
          gender: 'male',
          phone_number: '010-5555-6666',
          address: '서울시 중랑구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-29').toISOString(),
          updated_at: new Date('2024-01-12').toISOString(),
          emergency_contact: '010-5555-7777',
          medical_history: ['당뇨'],
          allergies: ['설탕']
        },
        {
          id: '11',
          name: '신할머니',
          age: 71,
          gender: 'female',
          phone_number: '010-6666-7777',
          address: '서울시 광진구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-28').toISOString(),
          updated_at: new Date('2024-01-11').toISOString(),
          emergency_contact: '010-6666-8888',
          medical_history: ['관절염'],
          allergies: []
        },
        {
          id: '12',
          name: '오환자',
          age: 49,
          gender: 'male',
          phone_number: '010-7777-9999',
          address: '서울시 동대문구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-27').toISOString(),
          updated_at: new Date('2024-01-10').toISOString(),
          emergency_contact: '010-7777-0000',
          medical_history: ['고지혈증'],
          allergies: []
        },
        {
          id: '13',
          name: '전할아버지',
          age: 79,
          gender: 'male',
          phone_number: '010-8888-0000',
          address: '서울시 중구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-26').toISOString(),
          updated_at: new Date('2024-01-09').toISOString(),
          emergency_contact: '010-8888-1111',
          medical_history: ['심장병'],
          allergies: ['아스피린']
        },
        {
          id: '14',
          name: '고환자',
          age: 53,
          gender: 'female',
          phone_number: '010-9999-1111',
          address: '서울시 용산구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-25').toISOString(),
          updated_at: new Date('2024-01-08').toISOString(),
          emergency_contact: '010-9999-2222',
          medical_history: ['천식'],
          allergies: ['꽃가루']
        },
        {
          id: '15',
          name: '문할머니',
          age: 76,
          gender: 'female',
          phone_number: '010-0000-2222',
          address: '서울시 서대문구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-24').toISOString(),
          updated_at: new Date('2024-01-07').toISOString(),
          emergency_contact: '010-0000-3333',
          medical_history: ['고혈압'],
          allergies: []
        },
        {
          id: '16',
          name: '양환자',
          age: 67,
          gender: 'male',
          phone_number: '010-1111-3333',
          address: '서울시 마포구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-23').toISOString(),
          updated_at: new Date('2024-01-06').toISOString(),
          emergency_contact: '010-1111-4444',
          medical_history: ['당뇨'],
          allergies: ['인슐린']
        },
        {
          id: '17',
          name: '백할아버지',
          age: 81,
          gender: 'male',
          phone_number: '010-2222-4444',
          address: '서울시 영등포구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-22').toISOString(),
          updated_at: new Date('2024-01-05').toISOString(),
          emergency_contact: '010-2222-5555',
          medical_history: ['치매'],
          allergies: []
        },
        {
          id: '18',
          name: '남환자',
          age: 59,
          gender: 'female',
          phone_number: '010-3333-5555',
          address: '서울시 강남구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-21').toISOString(),
          updated_at: new Date('2024-01-04').toISOString(),
          emergency_contact: '010-3333-6666',
          medical_history: ['갑상선질환'],
          allergies: ['요오드']
        },
        {
          id: '19',
          name: '구환자',
          age: 73,
          gender: 'male',
          phone_number: '010-4444-6666',
          address: '서울시 서초구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-20').toISOString(),
          updated_at: new Date('2024-01-03').toISOString(),
          emergency_contact: '010-4444-7777',
          medical_history: ['폐질환'],
          allergies: ['담배연기']
        },
        {
          id: '20',
          name: '장할머니',
          age: 85,
          gender: 'female',
          phone_number: '010-5555-7777',
          address: '서울시 송파구',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2023-12-19').toISOString(),
          updated_at: new Date('2024-01-02').toISOString(),
          emergency_contact: '010-5555-8888',
          medical_history: ['관절염'],
          allergies: []
        }
      ]

      let filteredPatients = mockPatients

      // 간호사 필터 적용
      if (filters?.nurseId) {
        filteredPatients = filteredPatients.filter(p => p.nurse_id === filters.nurseId)
      }

      // 검색 필터 적용
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase()
        filteredPatients = filteredPatients.filter(p => 
          p.name.toLowerCase().includes(searchTerm) ||
          p.phone_number.includes(searchTerm) ||
          p.address.toLowerCase().includes(searchTerm)
        )
      }

      // 페이징 로직 - 명시적으로 전달된 경우에만 적용
      if (filters?.page !== undefined && filters?.limit !== undefined) {
        const page = filters.page
        const limit = filters.limit
        const startIndex = (page - 1) * limit
        const endIndex = startIndex + limit
        
        return {
          patients: filteredPatients.slice(startIndex, endIndex).map(dto => PatientMapper.toEntity(dto)),
          total: filteredPatients.length,
          page: page,
          totalPages: Math.ceil(filteredPatients.length / limit)
        }
      } else {
        // 페이징 없이 전체 데이터 반환
        return {
          patients: filteredPatients.map(dto => PatientMapper.toEntity(dto)),
          total: filteredPatients.length,
          page: 1,
          totalPages: 1
        }
      }
    }
  }

  /**
   * 특정 환자 조회
   */
  async getPatient(patientId: string): Promise<Patient> {
    try {
      const response = await patientApi.getPatient(patientId)
      return PatientMapper.toEntity(response)
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Patient API not available, using mock data')
      
      // patientId에 따라 다른 mock 데이터 반환
      const mockPatients: any[] = [
        {
          id: '1',
          name: '김환자',
          age: 65,
          gender: 'male',
          phone_number: '010-1234-5678',
          address: '서울시 강남구 테헤란로 123',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-15').toISOString(),
          updated_at: new Date('2024-01-20').toISOString(),
          emergency_contact: '010-1234-9999',
          medical_history: ['당뇨', '고혈압'],
          allergies: ['페니실린']
        },
        {
          id: '2',
          name: '이할머니',
          age: 78,
          gender: 'female',
          phone_number: '010-9876-5432',
          address: '서울시 서초구 서초대로 456',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-10').toISOString(),
          updated_at: new Date('2024-01-18').toISOString(),
          emergency_contact: '010-9876-1111',
          medical_history: ['관절염'],
          allergies: []
        },
        {
          id: '3',
          name: '박할아버지',
          age: 72,
          gender: 'male',
          phone_number: '010-5555-1234',
          address: '서울시 송파구 올림픽로 789',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-08').toISOString(),
          updated_at: new Date('2024-01-19').toISOString(),
          emergency_contact: '010-5555-9999',
          medical_history: ['심장병'],
          allergies: ['아스피린']
        },
        {
          id: '4',
          name: '최환자',
          age: 58,
          gender: 'female',
          phone_number: '010-7777-8888',
          address: '서울시 마포구 와우산로 321',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-12').toISOString(),
          updated_at: new Date('2024-01-21').toISOString(),
          emergency_contact: '010-7777-1111',
          medical_history: ['천식'],
          allergies: ['황사']
        },
        {
          id: '5',
          name: '정환자',
          age: 45,
          gender: 'male',
          phone_number: '010-9999-0000',
          address: '서울시 영등포구 여의대로 654',
          nurse_id: 'nurse-user-1',
          created_at: new Date('2024-01-05').toISOString(),
          updated_at: new Date('2024-01-17').toISOString(),
          emergency_contact: '010-9999-2222',
          medical_history: ['비만'],
          allergies: []
        }
      ]

      // patientId에 해당하는 환자 찾기
      const mockPatient = mockPatients.find(p => p.id === patientId) || mockPatients[0]
      
      return PatientMapper.toEntity(mockPatient)
    }
  }

  /**
   * 환자 생성
   */
  async createPatient(patientData: CreatePatientRequestDto): Promise<Patient> {
    try {
      const response = await patientApi.createPatient(patientData)
      return PatientMapper.toEntity(response)
    } catch (error) {
      throw new Error('Failed to create patient')
    }
  }

  /**
   * 환자 정보 업데이트
   */
  async updatePatient(patientId: string, patientData: UpdatePatientRequestDto): Promise<Patient> {
    try {
      const response = await patientApi.updatePatient(patientId, patientData)
      return PatientMapper.toEntity(response)
    } catch (error) {
      throw new Error('Failed to update patient')
    }
  }

  /**
   * 환자 삭제
   */
  async deletePatient(patientId: string): Promise<void> {
    try {
      await patientApi.deletePatient(patientId)
    } catch (error) {
      throw new Error('Failed to delete patient')
    }
  }

  /**
   * 환자의 건강 기록 조회
   */
  async getPatientHealthRecords(patientId: string, limit?: number): Promise<HealthRecord[]> {
    try {
      const params = limit ? { limit } : {}
      const response = await patientApi.getHealthRecords(patientId, params)
      
      return response.map(dto => PatientMapper.healthRecordToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Health records API not available, using mock data')
      
      const mockHealthRecords: any[] = [
        {
          id: '1',
          patient_id: patientId,
          blood_pressure_systolic: 130,
          blood_pressure_diastolic: 85,
          blood_sugar: 120,
          temperature: 36.5,
          recorded_at: new Date('2024-01-20T09:00:00').toISOString(),
          recorded_by: 'nurse-user-1',
          notes: '정상 범위'
        },
        {
          id: '2',
          patient_id: patientId,
          blood_pressure_systolic: 135,
          blood_pressure_diastolic: 88,
          blood_sugar: 115,
          temperature: 36.7,
          recorded_at: new Date('2024-01-19T14:00:00').toISOString(),
          recorded_by: 'nurse-user-1',
          notes: '약간 높음'
        },
        {
          id: '3',
          patient_id: patientId,
          blood_pressure_systolic: 128,
          blood_pressure_diastolic: 82,
          blood_sugar: 118,
          temperature: 36.4,
          recorded_at: new Date('2024-01-18T10:30:00').toISOString(),
          recorded_by: 'nurse-user-1',
          notes: '안정적'
        }
      ]

      return mockHealthRecords
        .slice(0, limit)
        .map(dto => PatientMapper.healthRecordToEntity(dto))
    }
  }

  /**
   * 건강 기록 추가
   */
  async addHealthRecord(healthRecordData: CreateHealthRecordRequestDto): Promise<HealthRecord> {
    try {
      const response = await patientApi.addHealthRecord(
        healthRecordData.patient_id,
        healthRecordData
      )
      return PatientMapper.healthRecordToEntity(response)
    } catch (error) {
      throw new Error('Failed to add health record')
    }
  }

  /**
   * 환자 통계 조회
   */
  async getPatientStats(nurseId?: string): Promise<{
    totalPatients: number
    newPatientsThisMonth: number
    averageAge: number
    genderDistribution: { male: number; female: number }
  }> {
    try {
      const params = nurseId ? { nurse_id: nurseId } : {}
      const response = await patientApi.getPatientStats(params)
      
      return {
        totalPatients: response.total_patients,
        newPatientsThisMonth: response.new_patients_this_month,
        averageAge: response.average_age,
        genderDistribution: response.gender_distribution
      }
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Patient stats API not available, using mock data')
      
      return {
        totalPatients: 3,
        newPatientsThisMonth: 1,
        averageAge: 68.3,
        genderDistribution: { male: 2, female: 1 }
      }
    }
  }

  /**
   * 환자 검색
   */
  async searchPatients(query: string, nurseId?: string): Promise<Patient[]> {
    try {
      const params = {
        q: query,
        ...(nurseId && { nurse_id: nurseId })
      }
      
      const response = await patientApi.searchPatients(params)
      return response.map(dto => PatientMapper.toEntity(dto))
    } catch (error) {
      // getPatients 메서드의 검색 기능 활용
      const result = await this.getPatients({ search: query, nurseId })
      return result.patients
    }
  }
} 