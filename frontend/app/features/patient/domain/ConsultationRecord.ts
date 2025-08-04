export interface ConsultationRecord {
  classification: string;
  title: string;
  content: string;
  createdAt: Date;
  status: ConsultationStatus;
}

export type ConsultationStatus = "PENDING" | "COMPLETED" | "CANCELED";