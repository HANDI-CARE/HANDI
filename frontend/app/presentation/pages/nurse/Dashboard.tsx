import { Row, Col } from 'antd'
import { AppLayout } from '../../components/templates/AppLayout'
import { useAuthStore } from '../../stores/authStore'
import { useTodayTasksForDashboard } from '../../../features/task/application/hooks/useTasks'
import { 
  usePatientDataForDashboard, 
  useHospitalScheduleDataForDashboard, 
  useConsultationScheduleData 
} from '../../../features/patient/application/hooks/usePatients'
import TodayWorkListCard from '../../components/organisms/TodayWorkList'
import SubHeader from '../../components/templates/components/SubHeader'
import PatientListCard from '../../components/organisms/PatientListCard'
import HospitalScheduleCard from '../../components/organisms/HospitalScheduleCard'
import ConsultationScheduleCard from '../../components/organisms/ConsultationScheduleCard'

export default function NurseDashboard() {
  const { user } = useAuthStore()
  
  // 훅을 사용하여 모든 데이터 가져오기
  const { data: tasksData, isLoading: tasksLoading } = useTodayTasksForDashboard(user?.id)
  const { data: patientsData, isLoading: patientsLoading } = usePatientDataForDashboard(user?.id)
  const { data: hospitalSchedulesData, isLoading: hospitalSchedulesLoading } = useHospitalScheduleDataForDashboard(user?.id)
  const { data: consultationSchedulesData, isLoading: consultationSchedulesLoading } = useConsultationScheduleData(user?.id)
  
  const tasks = tasksData || []
  const patients = patientsData || []
  const hospitalSchedules = hospitalSchedulesData || []
  const consultationSchedules = consultationSchedulesData || []

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <SubHeader 
            userName={user?.name || '박간호사'}
            date={new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })} 
          />
        </div>

        <Row gutter={[32, 32]}>
          {/* 오늘 할 일 */}
          <Col xs={24} lg={12}>
            <TodayWorkListCard tasks={tasks} />
          </Col>
          
          {/* 내 환자 목록 */}
          <Col xs={24} lg={12}>
            <PatientListCard patients={patients} />
          </Col>

          {/* 병원 일정 */}
          <Col xs={24} lg={12}>
            <HospitalScheduleCard schedules={hospitalSchedules} />
          </Col>

          {/* 상담 일정 */}
          <Col xs={24} lg={12}>
            <ConsultationScheduleCard schedules={consultationSchedules} />
          </Col>
        </Row>
      </div>
    </AppLayout>
  )
} 