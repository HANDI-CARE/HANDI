import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ConsultationService } from '../services/ConsultationService'
import type { Consultation } from '../../domain/Consultation'

const consultationService = ConsultationService.getInstance()

export const useConsultations = (nurseId?: string) => {
  return useQuery({
    queryKey: ['consultations', nurseId],
    queryFn: () => consultationService.getConsultations(nurseId || 'mock-nurse-id'),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

export const useConsultationsForGuardian = (guardianId?: string) => {
  return useQuery({
    queryKey: ['consultations-for-guardian', guardianId],
    queryFn: () => consultationService.getConsultationsForGuardian(guardianId || 'mock-guardian-id'),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

export const useConsultation = (consultationId: string) => {
  return useQuery({
    queryKey: ['consultation', consultationId],
    queryFn: () => consultationService.getConsultation(consultationId),
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

export const useCompleteConsultation = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (consultationId: string) => consultationService.completeConsultation(consultationId),
    onSuccess: () => {
      // 상담 완료 후 관련 쿼리 무효화
      queryClient.invalidateQueries({ queryKey: ['consultations'] })
    },
  })
} 