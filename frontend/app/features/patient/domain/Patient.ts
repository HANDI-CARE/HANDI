import type { 
  PatientResponseDto, 
  HealthRecordResponseDto, 
  ConsultationScheduleResponseDto 
} from '../infrastructure/dto/PatientDto'

// 복약 시간대 정의
export type MedicationTimeType = '아침 전' | '아침 후' | '점심 전' | '점심 후' | '저녁 전' | '저녁 후' | '취침 전'

// 복약 스케줄 데이터 타입
export interface MedicationSchedule {
  id: string
  patientId: string
  medicationName: string
  dosage: string
  frequency: string
  time: MedicationTimeType
  isRequired: boolean
  isCompleted: boolean
  completedAt?: Date
  notes?: string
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