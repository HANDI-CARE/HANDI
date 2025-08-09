import { Card, Col, Row } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useState } from "react";
import { useHospitals } from "../../../features/hospital/application/hooks/useHospitals";
import type { Hospital } from "../../../features/hospital/domain/Hospital";
import GenericCalendar from "../../components/organisms/GenericCalendar";
import GenericDetailList from "../../components/organisms/GenericDetailList";
import GenericStatistics from "../../components/organisms/GenericStatistics";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import BackToDashboardButton from "./components/BackToDashboardButton";

export default function HospitalSchedules() {
<<<<<<< HEAD
  const { user } = useAuthStore()
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs('2024-01-23'))
  const { data: hospitals, isLoading } = useHospitals()

  const selectedDateHospitals = hospitals?.filter(h =>
    dayjs(h.appointmentTime).format('YYYY-MM-DD') === selectedDate.format('YYYY-MM-DD')
  ) || []

  const currentMonthHospitals = hospitals?.filter(h =>
    dayjs(h.appointmentTime).format('YYYY-MM') === selectedDate.format('YYYY-MM')
  ) || []
=======
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs("2024-01-23"));
  const { data: hospitals, isLoading } = useHospitals(
    user?.id || "mock-nurse-id",
  );

  const selectedDateHospitals =
    hospitals?.filter(
      (h) =>
        dayjs(h.dateTime).format("YYYY-MM-DD") ===
        selectedDate.format("YYYY-MM-DD"),
    ) || [];

  const currentMonthHospitals =
    hospitals?.filter(
      (h) =>
        dayjs(h.dateTime).format("YYYY-MM") === selectedDate.format("YYYY-MM"),
    ) || [];
>>>>>>> origin/fe-dev

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date);
  };

  // 병원 추가 정보 렌더링 함수
  const renderHospitalInfo = (hospital: Hospital) => (
    <>
      <p className="text-gray-700 text-sm mb-1">{hospital.hospitalName}</p>
      <p className="text-gray-600 text-sm mb-1">{hospital.department}</p>
      <p className="text-gray-500 text-xs">담당의: {hospital.doctorName}</p>
    </>
  );

  // 병원 통계 계산 - 동적으로 모든 과 계산
  const calculateDepartmentStatistics = () => {
    // 과별 개수 계산
    const departmentCounts = currentMonthHospitals.reduce(
      (acc, hospital) => {
        const department = hospital.department;
        acc[department] = (acc[department] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // 색상 팔레트 (과가 많을 경우를 대비)
    const colors = [
      "#059669",
      "#2563eb",
      "#7c3aed",
      "#dc2626",
      "#ea580c",
      "#65a30d",
      "#0891b2",
      "#7c2d12",
      "#be185d",
      "#1e40af",
    ];

    // 통계 배열 생성
    const statistics = [
      {
        title: "총 병원 일정",
        value: currentMonthHospitals.length,
        color: "#1f2937",
      },
      // 과별 통계 추가
      ...Object.entries(departmentCounts).map(([department, count], index) => ({
        title: department,
        value: count,
        color: colors[index % colors.length], // 색상 순환
      })),
    ];

    return statistics;
  };

  const hospitalStatistics = calculateDepartmentStatistics();

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">
                병원 일정 전체보기
              </h1>
              <p className="text-base text-gray-600">
                박간호사님의 담당 환자 병원 일정
              </p>
            </div>
            <BackToDashboardButton />
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* Calendar Section */}
          <Col xs={24} lg={16}>
            <Card
              className="h-full shadow-lg"
              styles={{ body: { padding: "16px" } }}
            >
              <GenericCalendar
                items={hospitals || []}
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
                className="hospital-calendar"
              />
            </Card>
          </Col>

          {/* Selected Date Details */}
          <Col xs={24} lg={8}>
            <GenericDetailList
              selectedDate={selectedDate}
              items={selectedDateHospitals}
              title="병원 일정"
              emptyMessage="해당 날짜에 병원 일정이 없습니다."
              emptyIcon="🏥"
              isLoading={isLoading}
              renderAdditionalInfo={renderHospitalInfo}
              primaryButtonText="환자 상세페이지"
              secondaryButtonText="병원 일정 상세페이지"
            />
          </Col>
        </Row>

        {/* Statistics Section */}
        <GenericStatistics
          title="이번 달 통계 (담당 환자)"
          statistics={hospitalStatistics}
        />
      </div>
    </AppLayout>
  );
}
