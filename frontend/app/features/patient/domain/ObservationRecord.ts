export type ObservationRecordLevel = "HIGH" | "MEDIUM" | "LOW";

export interface ObservationRecord {
  significantId: number;
  senior: {
    id: number;
    name: string;
    gender: string;
    note: string;
    age: number;
  };
  content: string;
  level: string;
  createdAt: Date;
  nurse: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
  };
  guardian: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
  };
}
