import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { HospitalService } from '../services/HospitalService'
import type { Hospital, HospitalType } from '../../domain/Hospital'

const hospitalService = HospitalService.getInstance()

export const useHospitals = (nurseId?: string) => {
  return useQuery({
    queryKey: ['hospitals', nurseId],
    queryFn: () => hospitalService.getHospitals(nurseId || 'mock-nurse-id'),
    enabled: !!nurseId || true, // nurseId가 없어도 mock 데이터를 위해 실행
  })
}

export const useHospitalsForDashboard = (nurseId?: string) => {
  return useQuery({
    queryKey: ['hospitalsForDashboard', nurseId],
    queryFn: () => hospitalService.getHospitalsForDashboard(nurseId || 'mock-nurse-id'),
    enabled: !!nurseId || true, // nurseId가 없어도 mock 데이터를 위해 실행
  })
}

export const useHospital = (hospitalId: string) => {
  return useQuery({
    queryKey: ['hospital', hospitalId],
    queryFn: () => hospitalService.getHospital(hospitalId),
    enabled: !!hospitalId,
  })
}

export const useCompleteHospital = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (hospitalId: string) => hospitalService.completeHospital(hospitalId),
    onSuccess: () => {
      // 관련 쿼리들 무효화
      queryClient.invalidateQueries({ queryKey: ['hospitals'] })
      queryClient.invalidateQueries({ queryKey: ['hospitalsForDashboard'] })
    },
  })
} 