import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ConsultationService } from "../services/ConsultationService";
import type { 
  RegisterEmployeeScheduleRequest,
  EmployeeScheduleResponse 
} from "../../domain/Consultation";

const consultationService = ConsultationService.getInstance();

// 대시보드용 상담 일정 조회
export const useConsultations = () => {
  return useQuery({
    queryKey: ["consultations"],
    queryFn: () => consultationService.getConsultations(),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

// 보호자용 (guardian/consultation-schedules)
export const useConsultationsForGuardian = (guardianId?: number) => {
  return useQuery({
    queryKey: ["consultationsForGuardian", guardianId],
    queryFn: () =>
      consultationService.getConsultationsForGuardian(guardianId || 1),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  });
};

// 간호사가 선택한 상담 일정 조회 hook 추가
export const useEmployeeSchedule = () => {
  return useQuery({
    queryKey: ['employeeSchedule'],
    queryFn: async () => {
      try {
        const response = await consultationService.getEmployeeSchedule();
        return response;
      } catch (error) {
        console.warn("Employee schedule API not available");
      }
    },
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000,   // 10분
  });
};

export const useRegisterEmployeeSchedule = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: RegisterEmployeeScheduleRequest) =>
      consultationService.registerEmployeeSchedule(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consultations"] });
    },
  });
};