export type ObservationRecordType = "normal" | "warning" | "danger";

export interface ObservationRecord {
  id: number;
  content: string;
  date: Date;
  type: ObservationRecordType;
}
