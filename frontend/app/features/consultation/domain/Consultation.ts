export interface Consultation {
  id: number;
  patientName: string;
  title: string;
  guardianName: string;
  employeeName: string;
  meetingTime: string;
}

export interface CreateConsultationRequest {
  patientName: string;
  topic: string;
  guardian: string;
  dateTime: string;
  status: "위험" | "주의" | "양호";
  note: string | null;
}

export interface UpdateConsultationRequest {
  id: string;
  patientName?: string;
  topic?: string;
  guardian?: string;
  dateTime?: string;
  status?: "위험" | "주의" | "양호";
  note: string | null;
}
