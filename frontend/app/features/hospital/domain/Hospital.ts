export interface Hospital {
  id: string
  patientName: string
  hospital: string
  department: string
  doctor: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface HospitalType {
  id: string
  patientName: string
  hospital: string
  department: string
  doctor: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface CreateHospitalRequest {
  patientName: string
  hospital: string
  department: string
  doctor: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface UpdateHospitalRequest {
  id: string
  patientName?: string
  hospital?: string
  department?: string
  doctor?: string
  dateTime?: string
  status?: '위험' | '주의' | '양호'
  note?: string
} 