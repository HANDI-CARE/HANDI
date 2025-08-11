import type { OffsetPaginatedResponseDto } from "../../../../shared/infrastructure/api/dto";

export interface TaskDto {
  id: string;
  title: string;
  patient_name: string;
  time: string;
  type: string;
  status: "pending" | "completed" | "cancelled";
  nurse_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskRequestDto {
  title: string;
  patient_name: string;
  time: string;
  type: string;
  nurse_id: string;
}

export interface UpdateTaskRequestDto {
  title?: string;
  patient_name?: string;
  time?: string;
  type?: string;
  status?: "pending" | "completed" | "cancelled";
}

export interface TodayMedicationScheduleDto {
  id: number;
  schedulesId: number;
  medicationName: string;
  seniorId: number;
  seniorName: string;
  medicationPhotoPath: string;
  medicatedAt: string | null;
  medicationDate: string;
  medicationTime: string;
  medicationExactTime: string;
  createdAt: string;
  updatedAt: string;
}

export type TodayMedicationScheduleResponseDto = TodayMedicationScheduleDto[];