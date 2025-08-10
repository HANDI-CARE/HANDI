import { Col, Input, Row } from "antd";
import { useState } from "react";
import { usePatientsForGuardian, useRecentObservationRecord } from "../../../features/patient/application/hooks/usePatients";
import type { PatientList } from "../../../features/patient/domain/Patient";
import RegisteredPatientsCard from "../../components/organisms/RegisteredPatientsCard";
import { AppLayout } from "../../components/templates/AppLayout";
import { useUserStore } from "../../stores/userStore";
import BackToDashboardButton from "./components/BackToDashboardButton";

const { Search } = Input;

export default function GuardianPatients() {
  const { user } = useUserStore();
  const [searchTerm, setSearchTerm] = useState("");
  const { data: patientsData, isLoading } = useRecentObservationRecord();

  const patients = patientsData || [];

  const filteredPatients =
    patients.filter((patient) =>
      patient.senior.name.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || [];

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
                총 {patients.length}명의 환자가 등록되어 있습니다.
              </div>
            </Col>
          </Row>
        </div>

        {/* 환자 목록 */}
        <Row gutter={[24, 24]}>
          <Col xs={24}>
            <RegisteredPatientsCard
              patients={patients}
              isLoading={isLoading}
            />
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
}
