export interface Task {
  id: string;
  title: string;
  patientName: string;
  time: string;
  type: string;
  status: "pending" | "completed" | "cancelled";
  nurseId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskType {
  title: string;
  patientName: string;
  time: string;
  type: string;
}

export interface CreateTaskRequest {
  title: string;
  patientName: string;
  time: string;
  type: string;
  nurseId: string;
}

export interface UpdateTaskRequest {
  title?: string;
  patientName?: string;
  time?: string;
  type?: string;
  status?: "pending" | "completed" | "cancelled";
}

export interface TodayMedicationSchedule {
  id: number;
  schedulesId: number;
  medicationName: string;
  seniorId: number;
  seniorName: string;
  medicationPhotoPath: string;
  medicatedAt: Date | null;
  medicationDate: Date;
  medicationTime: string;
  medicationExactTime: Date;
  createdAt: Date;
  updatedAt: Date;
}