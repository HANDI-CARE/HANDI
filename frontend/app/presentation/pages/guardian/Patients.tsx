import { Col, Input, Row } from "antd";
import { useState } from "react";
import { usePatientsForGuardian } from "../../../features/patient/application/hooks/usePatients";
import type { PatientList } from "../../../features/patient/domain/Patient";
import RegisteredPatientsCard from "../../components/organisms/RegisteredPatientsCard";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import BackToDashboardButton from "./components/BackToDashboardButton";

const { Search } = Input;

export default function GuardianPatients() {
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: patientsData, isLoading } = usePatientsForGuardian(
    user?.id || "mock-guardian-id",
  );

  const filteredPatients =
    patientsData?.filter((patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || [];

  // PatientData를 PatientList로 변환
  const transformedPatients: PatientList[] = filteredPatients.map((patient) => ({
    significantId: parseInt(patient.id),
    senior: {
      id: parseInt(patient.id),
      name: patient.name,
      gender: "MALE" as const,
      note: patient.note,
      age: patient.age,
    },
    content: patient.diagnosis,
    level: patient.status === "위험" ? 3 : patient.status === "주의" ? 2 : 1,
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
  }));

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">
                등록된 환자 목록
              </h1>
              <p className="text-base text-gray-600">
                고보호자님의 등록된 환자들
              </p>
            </div>
            <BackToDashboardButton />
          </div>
        </div>

        {/* 검색 및 필터 */}
        <div className="mb-6">
          <Row gutter={[16, 16]} align="middle">
            <Col xs={24} md={8}>
              <Search
                placeholder="환자 이름으로 검색"
                allowClear
                onSearch={handleSearch}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: "400px" }}
              />
            </Col>
            <Col xs={24} md={8}>
              <div className="text-sm text-gray-600">
                총 {transformedPatients.length}명의 환자가 등록되어 있습니다.
              </div>
            </Col>
          </Row>
        </div>

        {/* 환자 목록 */}
        <Row gutter={[24, 24]}>
          <Col xs={24}>
            <RegisteredPatientsCard
              patients={transformedPatients}
              isLoading={isLoading}
            />
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
}
