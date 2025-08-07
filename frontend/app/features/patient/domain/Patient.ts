import type { 
  PatientResponseDto, 
  HealthRecordResponseDto, 
  ConsultationScheduleResponseDto 
} from '../infrastructure/dto/PatientDto'

// 복약 시간대 정의
export type MedicationTimeType = 'BEFORE_BREAKFAST' | 'AFTER_BREAKFAST' | 'BEFORE_LUNCH' | 'AFTER_LUNCH' | 'BEFORE_DINNER' | 'AFTER_DINNER' | 'BEDTIME'

// 복약 스케줄 데이터 타입
export interface MedicationSchedule {
  id: number
  seniorId: number
  seniorName: string
  medicationName: string
  startDate: string
  endDate: string
  description: string
  medicationInfo: string
  medicationTimes: MedicationTimeType[]
}

// 환자 데이터 타입
export interface PatientData {
  id: string;
  name: string;
  age: number;
  diagnosis: string;
  lastVisit: string;
  status: '위험' | '주의' | '양호';
  note: string;
  medicationSchedule?: MedicationSchedule[];
}

// 병원 일정 데이터 타입
export interface HospitalScheduleData {
  id: string;
  patientName: string;
  hospital: string;
  department: string;
  dateTime: string;
}

// 상담 일정 데이터 타입
export interface ConsultationScheduleData {
  id: string;
  patientName: string;
  topic: string;
  guardian: string;
  dateTime: string;
}

export interface Patient {
  id: string
  name: string
  age: number
  gender: 'male' | 'female'
  phoneNumber: string
  address: string
  nurseId: string
  createdAt: Date
  updatedAt: Date
  emergencyContact?: string
  medicalHistory?: string[]
  allergies?: string[]
}

export interface HealthRecord {
  id: string
  patientId: string
  bloodPressure: {
    systolic: number
    diastolic: number
  }
  bloodSugar: number
  temperature: number
  recordedAt: Date
  notes?: string
  recordedBy: string
}

export interface ConsultationSchedule {
  id: string
  nurseId: string
  date: Date
  timeSlot: string
  isAvailable: boolean
  patientId?: string
  patientName?: string
  consultationType?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
}

// 시니어(환자) 도메인
export interface Senior {
  id: number
  name: string
  gender: 'MALE' | 'FEMALE'
  note: string
  age: number
}

// 간호사 도메인
export interface Nurse {
  id: number
  name: string
  email: string
  phoneNumber: string
}

// 보호자 도메인
export interface Guardian {
  id: number
  name: string
  email: string
  phoneNumber: string
}

// 환자 리스트 도메인 (Significant)
export interface PatientList {
  significantId: number
  senior: Senior
  content: string
  level: number
  levelText: '위험' | '주의' | '양호'
  createdAt: string
  lastHospitalVisit: string
  nurse: Nurse
  guardian: Guardian
} 