import { Col, Row, Typography, Avatar, Space } from "antd";
import { UserOutlined, CalendarOutlined } from "@ant-design/icons";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import { useHospitals } from "../../../features/hospital/application/hooks/useHospitals";
import {
  useSeniorEmployeesWithObservationRecords,
} from "../../../features/patient/application/hooks/usePatients";
import { PatientMapper } from "../../../features/patient/application/mappers/PatientMapper";
import ConsultationScheduleCard from "../../components/organisms/ConsultationScheduleCard";
import HospitalScheduleCard from "../../components/organisms/HospitalScheduleCard";
import PatientListCard from "../../components/organisms/PatientListCard";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import type { AllSchedules } from "../../../features/hospital/domain/Hospital";
import type { Hospital } from "../../../features/hospital/domain/Hospital";
import type { Consultation } from "../../../features/consultation/domain/Consultation";
import dayjs from "dayjs";

const { Title, Text } = Typography;

export default function Schedule() {
  const { user } = useAuthStore();

  // 훅을 사용하여 데이터 가져오기
  const { data: patientsData, isLoading: patientsLoading } =
    useSeniorEmployeesWithObservationRecords();
  const { data: hospitalSchedulesData, isLoading: hospitalSchedulesLoading } =
    useHospitals();
  const {
    data: consultationSchedulesData,
    isLoading: consultationSchedulesLoading,
  } = useConsultations();

  const patients = patientsData?.patients?.map(patient => 
    PatientMapper.seniorEmployeeWithObservationToPatientList(patient)
  ) || [];

  // Hospital 데이터를 AllSchedules로 변환
  const hospitalSchedules: AllSchedules[] = (hospitalSchedulesData || []).map((hospital: Hospital) => ({
    id: hospital.id,
    nurse: {
      id: 1, // 기본값
      name: "간호사",
      email: "nurse@example.com",
      phoneNumber: "010-0000-0000"
    },
    guardian: {
      id: 1, // 기본값
      name: "보호자",
      email: "guardian@example.com",
      phoneNumber: "010-0000-0000"
    },
    senior: {
      id: hospital.seniorId,
      name: hospital.patientName,
      gender: "MALE" as const,
      note: hospital.note || "",
      age: 70 // 기본값
    },
    meetingTime: new Date(hospital.appointmentTime),
    status: hospital.status === "SCHEDULED" ? "PENDING" as const : 
            hospital.status === "COMPLETED" ? "CONDUCTED" as const : "CANCELLED" as const,
    title: `${hospital.hospitalName} - ${hospital.department}`,
    meetingType: "withDoctor" as const,
    content: hospital.note || "",
    classification: hospital.department,
    hospitalName: hospital.hospitalName,
    doctorName: hospital.doctorName || null
  }));

  // Consultation 데이터를 AllSchedules로 변환
  const consultationSchedules: AllSchedules[] = (consultationSchedulesData || []).map((consultation: Consultation) => ({
    id: consultation.id,
    nurse: {
      id: 1, // 기본값
      name: consultation.employeeName,
      email: "nurse@example.com",
      phoneNumber: "010-0000-0000"
    },
    guardian: {
      id: 1, // 기본값
      name: consultation.guardianName,
      email: "guardian@example.com",
      phoneNumber: "010-0000-0000"
    },
    senior: {
      id: 1, // 기본값
      name: consultation.patientName,
      gender: "MALE" as const,
      note: "",
      age: 70 // 기본값
    },
    meetingTime: new Date(consultation.meetingTime),
    status: "PENDING" as const,
    title: consultation.title,
    meetingType: "withEmployee" as const,
    content: consultation.title,
    classification: "상담",
    hospitalName: null,
    doctorName: null
  }));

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
                icon={<CalendarOutlined />}
              />
              <div>
                <Title level={3} style={{ margin: 0, color: '#262626' }}>
                  일정 보기
                </Title>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  병원 일정, 상담 일정, 환자 정보를 확인하세요.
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

        <Row gutter={[24, 24]}>
          {/* 병원 일정 */}
          <Col xs={24} lg={12}>
            <HospitalScheduleCard
              schedules={hospitalSchedules}
              isLoading={hospitalSchedulesLoading}
            />
          </Col>

          {/* 상담 일정 */}
          <Col xs={24} lg={12}>
            <ConsultationScheduleCard
              schedules={consultationSchedules}
              isLoading={consultationSchedulesLoading}
            />
          </Col>

          {/* 내 환자 목록 */}
          <Col xs={24}>
            <PatientListCard patients={patients} isLoading={patientsLoading} />
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
}
