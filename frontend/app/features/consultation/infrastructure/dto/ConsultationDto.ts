export interface ConsultationDto {
  id: number;
  patientName: string;
  title: string;
  guardianName: string;
  employeeName: string;
  meetingTime: string;
}

export interface ConsultationTypeDto {
  id: string;
  patientName: string;
  topic: string;
  guardian: string;
  dateTime: string;
  status: "위험" | "주의" | "양호";
  note: string | null;
}

export interface CreateConsultationRequestDto {
  patientName: string;
  topic: string;
  guardian: string;
  dateTime: string;
  status: "위험" | "주의" | "양호";
  note: string | null;
}

export interface UpdateConsultationRequestDto {
  id: string;
  patientName?: string;
  topic?: string;
  guardian?: string;
  dateTime?: string;
  status?: "위험" | "주의" | "양호";
  note: string | null;
}
