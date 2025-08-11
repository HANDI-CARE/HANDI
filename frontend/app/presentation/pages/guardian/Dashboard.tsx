import { BellOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Button, Card, Col, Descriptions, Radio, Row, Tag } from "antd";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import { useAllSchedules, useHospitals } from "../../../features/hospital/application/hooks/useHospitals";
import { usePatientsForGuardian } from "../../../features/patient/application/hooks/usePatients";
import ConsultationScheduleCard from "../../components/organisms/ConsultationScheduleCard";
import HospitalScheduleCard from "../../components/organisms/HospitalScheduleCard";
import PatientListCard from "../../components/organisms/PatientListCard";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";


export default function GuardianDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [selectedPatientId, setSelectedPatientId] = useState<string>("all");

  // 훅을 사용하여 모든 데이터 가져오기
  const { data: patientsData, isLoading: patientsLoading } =
    usePatientsForGuardian(user?.id || "mock-guardian-id");
  const { data: hospitalSchedulesData, isLoading: hospitalSchedulesLoading } =
    useHospitals();
  const {
    data: consultationSchedulesData,
    isLoading: consultationSchedulesLoading,
  } = useConsultations();
  const { data: allEmployeeSchedulesData, isLoading: allEmployeeSchedulesLoading } =
    useAllSchedules({ meetingType: "withEmployee" }, { page: 1, size: 10 });
  const { data: allDoctorSchedulesData, isLoading: allDoctorSchedulesLoading } =
    useAllSchedules({ meetingType: "withDoctor" }, { page: 1, size: 10 });

  const patients = patientsData || [];
  const hospitalSchedules = hospitalSchedulesData || [];
  const consultationSchedules = consultationSchedulesData || [];
  const allEmployeeSchedules = allEmployeeSchedulesData?.result || [];
  const allDoctorSchedules = allDoctorSchedulesData?.result || [];

  // 선택된 환자 정보
  const selectedPatient =
    selectedPatientId === "all"
      ? null
      : patients.find((p) => p.id === selectedPatientId);

  // 선택된 환자에 대한 일정 필터링
  const filteredHospitalSchedules =
    selectedPatientId === "all"
      ? allDoctorSchedules
      : allDoctorSchedules.filter(
          (schedule) => schedule.senior.name === selectedPatient?.name,
        );

  const filteredConsultationSchedules =
    selectedPatientId === "all"
      ? allEmployeeSchedules
      : allEmployeeSchedules.filter(
          (schedule) => schedule.senior.name === selectedPatient?.name,
        );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "위험":
        return "red";
      case "주의":
        return "orange";
      case "양호":
        return "green";
      default:
        return "blue";
    }
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="bg-white shadow-sm px-6 py-4">
          <div className="flex justify-between items-center">
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate("/")}
            >
              <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center">
                <i className="fas fa-heartbeat text-white text-lg"></i>
              </div>
              <span className="text-xl font-semibold text-gray-900">Handi</span>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                type="text"
                icon={<BellOutlined />}
                onClick={() => navigate("/guardian/notifications")}
              >
                알림
              </Button>
              <Avatar icon={<UserOutlined />} className="bg-teal-500" />
              <span className="text-sm text-gray-600">
                {user?.name || "보호자"}
              </span>
            </div>
          </div>
        </header>

        {/* 환자 선택 라디오 버튼 */}
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <Radio.Group
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="flex gap-4"
            >
              <Radio.Button value="all">전체</Radio.Button>
              {patients.map((patient) => (
                <Radio.Button key={patient.id} value={patient.id}>
                  {patient.name}
                </Radio.Button>
              ))}
            </Radio.Group>
          </div>
        </div>

        {/* 선택된 환자 요약 정보 */}
        {selectedPatient && (
          <div className="mb-6">
            <Card
              title={
                <div className="flex items-center justify-between">
                  <span>환자 요약 정보</span>
                  <Link
                    to={`/nurse/patients/${selectedPatient.id}`}
                    className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
                  >
                    환자 상세 보기 →
                  </Link>
                </div>
              }
              className="shadow-md"
            >
              <Descriptions column={2} bordered>
                <Descriptions.Item label="이름">
                  {selectedPatient.name}
                </Descriptions.Item>
                <Descriptions.Item label="나이">
                  {selectedPatient.age}세
                </Descriptions.Item>
                <Descriptions.Item label="진단">
                  {selectedPatient.diagnosis}
                </Descriptions.Item>
                <Descriptions.Item label="최근 진료일">
                  {selectedPatient.lastVisit}
                </Descriptions.Item>
                <Descriptions.Item label="상태">
                  <Tag color={getStatusColor(selectedPatient.status)}>
                    {selectedPatient.status}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="참고사항" span={2}>
                  {selectedPatient.note}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </div>
        )}

        <Row gutter={[32, 32]}>
          {/* 등록된 환자 목록 - 전체 선택시에만 표시 */}
          {selectedPatientId === "all" && (
            <Col xs={24}>
              <PatientListCard
                patients={patients.map((patient) => ({
                  significantId: parseInt(patient.id),
                  senior: {
                    id: parseInt(patient.id),
                    name: patient.name,
                    gender: "MALE" as const,
                    note: patient.note,
                    age: patient.age,
                  },
                  content: patient.diagnosis,
                  level:
                    patient.status === "위험"
                      ? 3
                      : patient.status === "주의"
                        ? 2
                        : 1,
                  levelText: patient.status,
                  createdAt: new Date().toISOString(),
                  lastHospitalVisit: patient.lastVisit,
                  nurse: {
                    id: 1,
                    name: "담당간호사",
                    email: "nurse@hospital.com",
                    phoneNumber: "010-0000-0000",
                  },
                  guardian: {
                    id: 1,
                    name: "보호자",
                    email: "guardian@email.com",
                    phoneNumber: "010-0000-0000",
                  },
                }))}
                isLoading={patientsLoading}
                title="등록된 환자"
                linkTo="/guardian/patients"
                useGuardianItem={false}
                showModal={false}
              />
            </Col>
          )}

          {/* 병원 일정 */}
          <Col xs={24} lg={selectedPatientId === "all" ? 12 : 24}>
            <HospitalScheduleCard
              schedules={filteredHospitalSchedules}
              isLoading={hospitalSchedulesLoading}
              linkTo="/guardian/hospital-schedules"
              useGuardianItem={false}
            />
          </Col>

          {/* 상담 일정 */}
          <Col xs={24} lg={selectedPatientId === "all" ? 12 : 24}>
            <ConsultationScheduleCard
              schedules={filteredConsultationSchedules}
              isLoading={consultationSchedulesLoading}
              linkTo="/guardian/consultation-schedules"
              useGuardianItem={false}
            />
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
}
