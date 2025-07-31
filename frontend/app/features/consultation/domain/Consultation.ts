export interface Consultation {
  id: string
  patientName: string
  topic: string
  guardian: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface ConsultationType {
  id: string
  patientName: string
  topic: string
  guardian: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface CreateConsultationRequest {
  patientName: string
  topic: string
  guardian: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface UpdateConsultationRequest {
  id: string
  patientName?: string
  topic?: string
  guardian?: string
  dateTime?: string
  status?: '위험' | '주의' | '양호'
  note?: string
} 