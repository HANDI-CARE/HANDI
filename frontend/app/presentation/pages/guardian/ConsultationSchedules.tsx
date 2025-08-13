import { Card, Col, Row } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useState } from "react";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import type { Consultation } from "../../../features/consultation/domain/Consultation";
import GenericCalendar from "../../components/organisms/GenericCalendar";
import GenericDetailList from "../../components/organisms/GenericDetailList";
import GenericStatistics from "../../components/organisms/GenericStatistics";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import BackToDashboardButton from "./components/BackToDashboardButton";
import { useAllSchedules } from "~/features/hospital/application/hooks/useHospitals";
import type { AllSchedules } from "~/features/hospital/domain/Hospital";

export default function GuardianConsultationSchedules() {
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const { data: consultations, isLoading } = useConsultations();
  const { data: allSchedules, isLoading: isAllSchedulesLoading } = useAllSchedules({
    meetingType: "withEmployee",
  }, {
    page: 1,
    size: 9999,
  });

  const selectedDateConsultations =
    allSchedules?.result?.filter(
      (c) =>
        dayjs(c.meetingTime).format("YYYY-MM-DD") ===
        selectedDate.format("YYYY-MM-DD"),
    ) || [];

  const currentMonthConsultations =
    allSchedules?.result?.filter(
      (c) =>
        dayjs(c.meetingTime).format("YYYY-MM") ===
        selectedDate.format("YYYY-MM"),
    ) || [];

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date);
  };

  // 상담 추가 정보 렌더링 함수
  const renderConsultationInfo = (consultation: AllSchedules) => (
    <>
      <p className="text-gray-700 text-sm mb-1">{consultation.title}</p>
      <p className="text-gray-500 text-xs">
        {consultation.content}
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
      value: currentMonthConsultations.filter((c) => c.title.includes("관리"))
        .length,
      color: "#059669",
    },
    {
      title: "일반 상담",
      value: currentMonthConsultations.filter(
        (c) => !c.title.includes("관리") && !c.title.includes("지도"),
      ).length,
      color: "#2563eb",
    },
    {
      title: "지도 상담",
      value: currentMonthConsultations.filter((c) => c.title.includes("지도"))
        .length,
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
              {user && (
                <p className="text-base text-gray-600">
                  {user.name}님의 등록된 환자 상담 일정
                </p>
              )}
              {!user && (
                <p className="text-base text-gray-600">
                  고보호자님의 등록된 환자 상담 일정
                </p>
              )}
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
                items={allSchedules?.result || []}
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
          title="이번 달 통계 (등록된 환자)"
          statistics={consultationStatistics}
        />
      </div>
    </AppLayout>
  );
}
