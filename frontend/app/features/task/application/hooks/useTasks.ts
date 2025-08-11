import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { TaskService } from "../services/TaskService";

const taskService = TaskService.getInstance();

export const useTodayTasks = (nurseId?: string) => {
  return useQuery({
    queryKey: ["todayTasks", nurseId],
    queryFn: () => taskService.getTodayTasks(nurseId || "mock-nurse-id"),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

export const useTodayTasksForDashboard = (nurseId?: string) => {
  return useQuery({
    queryKey: ["todayTasksForDashboard", nurseId],
    queryFn: () =>
      taskService.getTodayTasksForDashboard(nurseId || "mock-nurse-id"),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

export const useCompleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => taskService.completeTask(taskId),
    onSuccess: () => {
      // 할 일 완료 후 관련 쿼리 무효화
      queryClient.invalidateQueries({ queryKey: ["todayTasks"] });
      queryClient.invalidateQueries({ queryKey: ["todayTasksForDashboard"] });
    },
  });
};

export const useTodayMedicationSchedules = () => {
  return useQuery({
    queryKey: ["todayMedicationSchedules"],
    queryFn: () => taskService.getTodayMedicationSchedules({ page: 1, size: 99999 }),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};