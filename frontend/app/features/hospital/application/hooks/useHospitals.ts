import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { HospitalService } from '../services/HospitalService'
import type { Hospital } from '../../domain/Hospital'

const hospitalService = HospitalService.getInstance()

export const useHospitals = (nurseId?: string) => {
  return useQuery({
    queryKey: ['hospitals', nurseId],
    queryFn: () => hospitalService.getHospitals(nurseId || 'mock-nurse-id'),
    enabled: true, // nurseId가 없어도 mock 데이터를 위해 실행
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

export const useHospitalsForGuardian = (guardianId?: string) => {
  return useQuery({
    queryKey: ['hospitals-for-guardian', guardianId],
    queryFn: () => hospitalService.getHospitalsForGuardian(guardianId || 'mock-guardian-id'),
    enabled: true, // guardianId가 없어도 mock 데이터를 위해 실행
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

export const useHospital = (hospitalId: string) => {
  return useQuery({
    queryKey: ['hospital', hospitalId],
    queryFn: () => hospitalService.getHospital(hospitalId),
    enabled: !!hospitalId,
    staleTime: 5 * 60 * 1000, // 5분
    gcTime: 10 * 60 * 1000, // 10분
  })
}

export const useCompleteHospital = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (hospitalId: string) => hospitalService.completeHospital(hospitalId),
    onSuccess: () => {
      // 관련 쿼리들 무효화
      queryClient.invalidateQueries({ queryKey: ['hospitals'] })
    },
  })
} 