import { Col, Row, Typography, Avatar, Space } from "antd";
import { UserOutlined, FileTextOutlined } from "@ant-design/icons";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import { useHospitals } from "../../../features/hospital/application/hooks/useHospitals";
import {
  useSeniorEmployeesWithObservationRecords,
  useTodayMedicationSchedulesNew,
} from "../../../features/patient/application/hooks/usePatients";
import { PatientMapper } from "../../../features/patient/application/mappers/PatientMapper";
import { useTodayTasksForDashboard } from "../../../features/task/application/hooks/useTasks";
import TodayWorkListCard from "../../components/organisms/TodayWorkList";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import dayjs from "dayjs";

const { Title, Text } = Typography;

export default function TodayTasks() {
  const { user } = useAuthStore();

  // 훅을 사용하여 모든 데이터 가져오기
  const { data: tasksData, isLoading: tasksLoading } =
    useTodayTasksForDashboard(user?.id || "mock-nurse-id");
  const { data: patientsData, isLoading: patientsLoading } =
    useSeniorEmployeesWithObservationRecords();
  const {
    data: medicationSchedulesData,
    isLoading: medicationSchedulesLoading,
  } = useTodayMedicationSchedulesNew();
  const { data: hospitalSchedulesData, isLoading: hospitalSchedulesLoading } =
    useHospitals();
  const {
    data: consultationSchedulesData,
    isLoading: consultationSchedulesLoading,
  } = useConsultations();

  const tasks = tasksData || [];
  const patients = patientsData?.patients?.map(patient => 
    PatientMapper.seniorEmployeeWithObservationToPatientList(patient)
  ) || [];
  const medicationSchedules = medicationSchedulesData || [];
  const hospitalSchedules = hospitalSchedulesData || [];
  const consultationSchedules = consultationSchedulesData || [];

  return (
    <AppLayout>
      <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* 헤더 섹션 */}
        <div style={{ marginBottom: '24px', background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Avatar 
                size={48} 
                style={{ backgroundColor: '#1890ff' }}
                icon={<FileTextOutlined />}
              />
              <div>
                <Title level={3} style={{ margin: 0, color: '#262626' }}>
                  오늘 할 일
                </Title>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  오늘 해야 할 업무들을 확인하고 관리하세요.
                </Text>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Text type="secondary" style={{ fontSize: '14px' }}>
                {dayjs().format("YYYY년 M월 D일 dddd")}
              </Text>
            </div>
          </div>
        </div>

        {/* 오늘 할 일 카드 */}
        <div style={{ background: 'white', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
          <TodayWorkListCard
            tasks={tasks}
            hospitalSchedules={hospitalSchedules}
            consultationSchedules={consultationSchedules}
            patients={patients}
            medicationSchedules={medicationSchedules}
            isLoading={
              tasksLoading ||
              hospitalSchedulesLoading ||
              consultationSchedulesLoading ||
              patientsLoading ||
              medicationSchedulesLoading
            }
          />
        </div>
      </div>
    </AppLayout>
  );
}
