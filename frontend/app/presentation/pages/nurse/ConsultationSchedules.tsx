import { Card, Col, Row } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import type { Consultation } from "../../../features/consultation/domain/Consultation";
import GenericCalendar from "../../components/organisms/GenericCalendar";
import GenericDetailList from "../../components/organisms/GenericDetailList";
import GenericStatistics from "../../components/organisms/GenericStatistics";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import BackToDashboardButton from "./components/BackToDashboardButton";

export default function ConsultationSchedules() {
  const { user } = useAuthStore();

  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs("2024-01-23"));
  const { data: consultations, isLoading } = useConsultations();

  const selectedDateConsultations =
    consultations?.filter(
      (c) =>
        dayjs(c.meetingTime).format("YYYY-MM-DD") ===
        selectedDate.format("YYYY-MM-DD"),
    ) || [];

  const currentMonthConsultations =
    consultations?.filter(
      (c) =>
        dayjs(c.meetingTime).format("YYYY-MM") ===
        selectedDate.format("YYYY-MM"),
    ) || [];

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date);
  };

  const handleBackToDashboard = () => {
    navigate("/nurse/dashboard");
  };

  // 상담 추가 정보 렌더링 함수
  const renderConsultationInfo = (consultation: Consultation) => (
    <>
      <p className="text-gray-700 text-sm mb-1">{consultation.title}</p>
      <p className="text-gray-500 text-xs">
        보호자: {consultation.guardianName}
      </p>
    </>
  );

  // 상담 통계 계산
  const consultationStatistics = [
    {
      title: "총 상담 건수",
      value: currentMonthConsultations.length,
      color: "#1f2937",
    },
    {
      title: "질병 관리",
      value: currentMonthConsultations.filter(
        (c) => c.title && c.title.includes("관리"),
      ).length,
      color: "#059669",
    },
    {
      title: "일반 상담",
      value: currentMonthConsultations.filter(
        (c) =>
          c.title && !c.title.includes("관리") && !c.title.includes("지도"),
      ).length,
      color: "#2563eb",
    },
    {
      title: "지도 상담",
      value: currentMonthConsultations.filter(
        (c) => c.title && c.title.includes("지도"),
      ).length,
      color: "#7c3aed",
    },
  ];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">
                상담 일정 전체보기
              </h1>
              <p className="text-base text-gray-600">
                박간호사님의 담당 환자 상담 일정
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
                items={consultations || []}
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
                className="consultation-calendar"
              />
            </Card>
          </Col>

          {/* Selected Date Details */}
          <Col xs={24} lg={8}>
            <GenericDetailList
              selectedDate={selectedDate}
              items={selectedDateConsultations}
              title="상담 일정"
              emptyMessage="해당 날짜에 상담 일정이 없습니다."
              emptyIcon="📅"
              isLoading={isLoading}
              renderAdditionalInfo={renderConsultationInfo}
              primaryButtonText="상세보기"
              secondaryButtonText="수정"
            />
          </Col>
        </Row>

        {/* Statistics Section */}
        <GenericStatistics
          title="이번 달 통계 (담당 환자)"
          statistics={consultationStatistics}
        />
      </div>
    </AppLayout>
  );
}
