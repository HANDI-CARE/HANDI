import { Col, Row, Empty } from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useState } from "react";
import { useAllSchedules } from "~/features/hospital/application/hooks/useHospitals";
import type { AllSchedules } from "~/features/hospital/domain/Hospital";
import { useConsultations } from "../../../features/consultation/application/hooks/useConsultations";
import GenericCalendar from "../../components/organisms/GenericCalendar";
import GenericDetailList from "../../components/organisms/GenericDetailList";
import GenericStatistics from "../../components/organisms/GenericStatistics";
import { AppLayout } from "../../components/templates/AppLayout";
import { useUserStore } from "../../stores/userStore";
import BackToDashboardButton from "./components/BackToDashboardButton";

export default function GuardianConsultationSchedules() {
  const { user } = useUserStore();
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const { data: consultations, isLoading } = useConsultations();
  const { data: allSchedules, isLoading: isAllSchedulesLoading } =
    useAllSchedules(
      {
        meetingType: "withEmployee",
      },
      {
        page: 1,
        size: 9999,
        startDate: dayjs().add(1, 'day').format("YYYYMMDD"),
        endDate: dayjs().add(10000, 'day').format("YYYYMMDD"),
      }
    );

  const selectedDateConsultations =
    allSchedules?.result?.filter(
      (c) =>
        dayjs(c.meetingTime).format("YYYY-MM-DD") ===
        selectedDate.format("YYYY-MM-DD")
    ) || [];

  const currentMonthConsultations =
    allSchedules?.result?.filter(
      (c) =>
        dayjs(c.meetingTime).format("YYYY-MM") ===
        selectedDate.format("YYYY-MM")
    ) || [];

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date);
  };

  const renderConsultationInfo = (consultation: AllSchedules) => (
    <>
      <p className="text-gray-700 text-sm mb-1">{consultation.title}</p>
      <p className="text-gray-500 text-xs">{consultation.content}</p>
    </>
  );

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
        (c) => !c.title.includes("관리") && !c.title.includes("지도")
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
      {/* 컨테이너 폭 제한 제거 + 좌우 카드가 화면을 채우도록 높이 부여 */}
      <div className="w-full">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">
                상담 일정 전체보기
              </h1>
              {user ? (
                <p className="text-base text-gray-600">
                  {user.name}님의 등록된 환자 상담 일정
                </p>
              ) : (
                <p className="text-base text-gray-600">
                  보호자님의 등록된 환자 상담 일정
                </p>
              )}
            </div>
            <BackToDashboardButton />
          </div>
        </div>

        {/* 좌: 달력 / 우: 리스트 - 화면 높이를 크게 사용 */}
        <Row gutter={[24, 24]} className="items-stretch">
          {/* Calendar Section: 이중 Card 제거, 컬럼 고정 높이 */}
          <Col xs={24} lg={16}>
            <GenericCalendar
              items={allSchedules?.result || []}
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
              className="h-full"
            />
          </Col>

          {/* Selected Date Details: 리스트 컬럼도 동일 높이로 맞추고 내부 카드가 꽉 차도록 */}
          <Col xs={24} lg={8}>
            <GenericDetailList
              selectedDate={selectedDate}
              items={selectedDateConsultations}
              title="상담 일정"
              emptyMessage="해당 날짜에 상담 일정이 없습니다."
              emptyIcon="📅"
              isLoading={isLoading}
              renderAdditionalInfo={renderConsultationInfo}
              primaryButtonText="환자 상세보기"
              secondaryButtonText="일정 수정하기"
            />
          </Col>
        </Row>

        <GenericStatistics
          title="이번 달 통계 (등록된 환자)"
          statistics={consultationStatistics}
        />
      </div>
    </AppLayout>
  );
}
