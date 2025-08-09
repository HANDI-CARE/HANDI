import { Descriptions, Spin, Tag } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import type { PatientList } from "../../../features/patient/domain/Patient";
import { Card } from "../atoms/Card";
import Modal from "../atoms/Modal";
import PatientOverviewItem from "../molecules/PatientOverviewItem";
import RegisteredPatientItem from "../molecules/RegisteredPatientItem";

interface PatientListCardProps {
  patients: PatientList[];
  isLoading?: boolean;
  title?: string;
  linkTo?: string;
  useGuardianItem?: boolean;
  showModal?: boolean;
}

export default function PatientListCard({
  patients,
  isLoading = false,
  title = "환자 리스트",
  linkTo = "/nurse/patients",
  useGuardianItem = false,
  showModal = true,
}: PatientListCardProps) {
  const [selectedPatient, setSelectedPatient] = useState<PatientList | null>(
    null,
  );
  const [open, setOpen] = useState(false);

  const handleStatusClick = (patient: PatientList) => {
    if (showModal) {
      setSelectedPatient(patient);
      setOpen(true);
    }
  };

  const getStatusColor = (levelText: string) => {
    switch (levelText) {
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

  const getStatusDescription = (levelText: string) => {
    switch (levelText) {
      case "위험":
        return "즉시 주의가 필요한 상태입니다. 의료진과 상담이 권장됩니다.";
      case "주의":
        return "관찰이 필요한 상태입니다. 정기적인 체크가 필요합니다.";
      case "양호":
        return "안정적인 상태입니다. 현재 관리 방식을 유지하세요.";
      default:
        return "상태 정보가 없습니다.";
    }
  };

  return (
    <Card
      title={
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-gray-900">{title}</span>
          <Link
            to={linkTo}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline transition-colors"
          >
            전체보기 →
          </Link>
        </div>
      }
      className="h-full shadow-lg border border-gray-200"
      styles={{ body: { padding: "20px" } }}
    >
      {isLoading ? (
        <div className="text-center py-12">
          <Spin size="large" />
          <p className="mt-4 text-gray-500">데이터를 불러오는 중...</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-h-[400px] overflow-y-auto pr-2">
          {patients.map((patient) =>
            useGuardianItem ? (
              <RegisteredPatientItem key={patient.significantId} {...patient} />
            ) : (
              <PatientOverviewItem
                key={patient.significantId}
                patientId={patient.senior.id.toString()}
                name={patient.senior.name}
                age={patient.senior.age}
                diagnosis={patient.content}
                lastVisit={patient.lastHospitalVisit || "정보 없음"}
                status={patient.levelText}
                onStatusClick={() => handleStatusClick(patient)}
              />
            ),
          )}
        </div>
      )}

      {showModal && (
        <Modal
          open={open}
          onCancel={() => setOpen(false)}
          footer={null}
          title={
            <div className="flex items-center gap-3">
              <span className="text-lg font-semibold">환자 상태 정보</span>
              {selectedPatient && (
                <Tag
                  color={getStatusColor(selectedPatient.levelText)}
                  className="text-sm px-3 py-1"
                >
                  {selectedPatient.levelText}
                </Tag>
              )}
            </div>
          }
          width={550}
          className="patient-status-modal"
        >
          {selectedPatient && (
            <div className="space-y-6">
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="환자명" className="font-medium">
                  {selectedPatient.senior.name}
                </Descriptions.Item>
                <Descriptions.Item label="나이">
                  {selectedPatient.senior.age}세
                </Descriptions.Item>
                <Descriptions.Item label="관찰내용">
                  {selectedPatient.content}
                </Descriptions.Item>
                <Descriptions.Item label="최근 진료일">
                  {selectedPatient.lastHospitalVisit || "정보 없음"}
                </Descriptions.Item>
                <Descriptions.Item label="상태">
                  <Tag
                    color={getStatusColor(selectedPatient.levelText)}
                    className="font-medium"
                  >
                    {selectedPatient.levelText}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="담당간호사">
                  {selectedPatient.nurse.name}
                </Descriptions.Item>
                <Descriptions.Item label="보호자">
                  {selectedPatient.guardian.name}
                </Descriptions.Item>
              </Descriptions>

              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-900 mb-3">상태 설명</h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {getStatusDescription(selectedPatient.levelText)}
                </p>
              </div>

              {selectedPatient.senior.note && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-900 mb-3">참고사항</h4>
                  <p className="text-gray-700 text-sm leading-relaxed">
                    {selectedPatient.senior.note}
                  </p>
                </div>
              )}
            </div>
          )}
        </Modal>
      )}
    </Card>
  );
}
