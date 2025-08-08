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
