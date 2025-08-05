export interface ConsultationDto {
  id: string
  patientName: string
  topic: string
  guardian: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface ConsultationTypeDto {
  id: string
  patientName: string
  topic: string
  guardian: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface CreateConsultationRequestDto {
  patientName: string
  topic: string
  guardian: string
  dateTime: string
  status: '위험' | '주의' | '양호'
  note?: string
}

export interface UpdateConsultationRequestDto {
  id: string
  patientName?: string
  topic?: string
  guardian?: string
  dateTime?: string
  status?: '위험' | '주의' | '양호'
  note?: string
} 