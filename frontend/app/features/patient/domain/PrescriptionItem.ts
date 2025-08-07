import type { MedicationScheduleTime } from "./MedicationItem";

export interface PrescriptionItem {
  id: number;
  seniorId: number;
  seniorName: string;
  medicationName: string;
  startDate: string;
  endDate: string;
  description: string;
  medicationInfo: string;
  medicationTimes: MedicationScheduleTime[];
}
