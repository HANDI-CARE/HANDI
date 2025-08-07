import { useQuery } from '@tanstack/react-query'
import { ConsultationService } from '../services/ConsultationService'
import type { Consultation } from '../../domain/Consultation'

const consultationService = ConsultationService.getInstance()

// 대시보드용 상담 일정 조회
export const useConsultations = () => {
  return useQuery({
    queryKey: ['consultations'],
    queryFn: () => consultationService.getConsultations(),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

// 보호자용 (guardian/consultation-schedules)
export const useConsultationsForGuardian = (guardianId?: string) => {
  return useQuery({
    queryKey: ['consultationsForGuardian', guardianId],
    queryFn: () => consultationService.getConsultationsForGuardian(guardianId || 'mock-guardian-id'),
    enabled: true,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
} 