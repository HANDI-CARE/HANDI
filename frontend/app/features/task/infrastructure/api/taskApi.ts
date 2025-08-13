import type { OffsetPaginatedRequestParams, OffsetPaginatedResponseDto } from "~/shared/infrastructure/api/dto";
import { httpClient } from "../../../../shared/infrastructure/api/httpClient";
import type {
  CreateTaskRequestDto,
  TaskDto,
  TodayMedicationScheduleResponseDto,
  UpdateTaskRequestDto,
} from "../dto/TaskDto";

export const taskApi = {
  /**
   * 오늘 할 일 목록 조회
   */
  getTodayTasks: async (nurseId: number): Promise<TaskDto[]> => {
    const response = await httpClient.get(`/tasks/today`, {
      params: { nurse_id: nurseId },
    });
    return response.data;
  },

  /**
   * 할 일 생성
   */
  createTask: async (taskData: CreateTaskRequestDto): Promise<TaskDto> => {
    const response = await httpClient.post("/tasks", taskData);
    return response.data;
  },

  /**
   * 할 일 업데이트
   */
  updateTask: async (
    taskId: string,
    taskData: UpdateTaskRequestDto,
  ): Promise<TaskDto> => {
    const response = await httpClient.put(`/tasks/${taskId}`, taskData);
    return response.data;
  },

  /**
   * 할 일 삭제
   */
  deleteTask: async (taskId: string): Promise<void> => {
    await httpClient.delete(`/tasks/${taskId}`);
  },

  /**
   * 할 일 완료 처리
   */
  completeTask: async (taskId: string): Promise<TaskDto> => {
    const response = await httpClient.patch(`/tasks/${taskId}/complete`);
    return response.data;
  },

  /**
   * 오늘 복약 일정 조회
   */
  getTodayMedicationSchedules: async (
    params: OffsetPaginatedRequestParams,
  ): Promise<OffsetPaginatedResponseDto<TodayMedicationScheduleResponseDto>> => {
    const response = await httpClient.get<OffsetPaginatedResponseDto<TodayMedicationScheduleResponseDto>>(`/medications/today`, {
      params: {...params}
    });
    return response.data;
  },
};
