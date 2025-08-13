import { Col, Row } from "antd";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import { useHospitals } from "../../../features/hospital/application/hooks/useHospitals";
import {
  useRecentObservationRecord,
  useSeniorEmployeesWithObservationRecords,
  useTodayMedicationSchedulesNew,
} from "../../../features/patient/application/hooks/usePatients";
import { useTodayMedicationSchedules } from "../../../features/task/application/hooks/useTasks";
import { PatientMapper } from "../../../features/patient/application/mappers/PatientMapper";
import { useTodayTasksForDashboard } from "../../../features/task/application/hooks/useTasks";
import ConsultationScheduleCard from "../../components/organisms/ConsultationScheduleCard";
import HospitalScheduleCard from "../../components/organisms/HospitalScheduleCard";
import PatientListCard from "../../components/organisms/PatientListCard";
import TodayWorkListCard from "../../components/organisms/TodayWorkList";
import { AppLayout } from "../../components/templates/AppLayout";
import SubHeader from "../../components/templates/components/SubHeader";
import { useAuthStore } from "../../stores/authStore";
import { useAllSchedules } from "../../../features/hospital/application/hooks/useHospitals";

export default function NurseDashboard() {
  const { user } = useAuthStore();

  // 훅을 사용하여 모든 데이터 가져오기
  const { data: tasksData, isLoading: tasksLoading } =
    useTodayTasksForDashboard(user?.id || "mock-nurse-id");
  const { data: todayMedicationSchedulesData, isLoading: todayMedicationSchedulesLoading } =
    useTodayMedicationSchedules();
  const { data: patientsData, isLoading: patientsLoading } =
    useSeniorEmployeesWithObservationRecords();
  const { data: recentObservationRecordData, isLoading: recentObservationRecordLoading } =
    useRecentObservationRecord();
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
  const { data: allEmployeeSchedulesData, isLoading: allEmployeeSchedulesLoading } =
    useAllSchedules({ meetingType: "withEmployee" }, { page: 1, size: 5 });
  const { data: allDoctorSchedulesData, isLoading: allDoctorSchedulesLoading } =
    useAllSchedules({ meetingType: "withDoctor" }, { page: 1, size: 5 });


  const todayMedicationSchedules = todayMedicationSchedulesData || [];
  const tasks = tasksData || [];
  const patients = patientsData?.patients?.map(patient => 
    PatientMapper.seniorEmployeeWithObservationToPatientList(patient)
  ) || [];
  const medicationSchedules = medicationSchedulesData || [];
  const hospitalSchedules = hospitalSchedulesData || [];
  const consultationSchedules = consultationSchedulesData || [];
  const allEmployeeSchedules = allEmployeeSchedulesData?.result || [];
  const allDoctorSchedules = allDoctorSchedulesData?.result || [];
  const recentObservationRecord = recentObservationRecordData || [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <SubHeader
            userName={user?.name || "박간호사"}
            date={new Date().toLocaleDateString("ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          />
        </div>

        <Row gutter={[32, 32]}>
          {/* 오늘 할 일 - 전체 너비 */}
          <Col xs={24}>
            <div className="min-h-[600px]">
              <TodayWorkListCard
                hospitalSchedules={allDoctorSchedules}
                consultationSchedules={allEmployeeSchedules}
                medicationSchedules={todayMedicationSchedules}
                isLoading={
                  hospitalSchedulesLoading ||
                  consultationSchedulesLoading ||
                  todayMedicationSchedulesLoading
                }
              />
            </div>
          </Col>

          {/* 내 환자 목록 - 아래쪽 전체 너비 */}
          <Col xs={24}>
            <PatientListCard patients={recentObservationRecord} isLoading={recentObservationRecordLoading} />
          </Col>

          {/* 병원 일정 */}
          <Col xs={24} lg={12}>
            <HospitalScheduleCard
              schedules={allEmployeeSchedules}
              isLoading={allEmployeeSchedulesLoading}
              useGuardianItem={false}
              linkTo="/nurse/hospital-schedules"
            />
          </Col>

          {/* 상담 일정 */}
          <Col xs={24} lg={12}>
            <ConsultationScheduleCard
              schedules={allDoctorSchedules}
              isLoading={allDoctorSchedulesLoading}
              useGuardianItem={false}
              linkTo="/nurse/consultation"
            />
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
}
