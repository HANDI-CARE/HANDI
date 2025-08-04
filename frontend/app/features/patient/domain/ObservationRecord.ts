

export interface ObservationRecord {
  id: string;
  content: string;
  timestamp: string;
  type: "normal" | "warning" | "danger";
}
