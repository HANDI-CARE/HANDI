import { useState } from 'react'
import { Row, Col, Card, Button } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { AppLayout } from '../../components/templates/AppLayout'
import { useAuthStore } from '../../stores/authStore'
import { useConsultations } from '../../../features/consultation/application/hooks/useConsultations'
import GenericCalendar from '../../components/organisms/GenericCalendar'
import GenericDetailList from '../../components/organisms/GenericDetailList'
import GenericStatistics from '../../components/organisms/GenericStatistics'
import type { ConsultationType } from '../../../features/consultation/domain/Consultation'

export default function ConsultationSchedules() {
  const { user } = useAuthStore()
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs('2024-01-23'))
  const { data: consultations, isLoading } = useConsultations(user?.id)

  const selectedDateConsultations = consultations?.filter(c =>
    dayjs(c.dateTime).format('YYYY-MM-DD') === selectedDate.format('YYYY-MM-DD')
  ) || []

  const currentMonthConsultations = consultations?.filter(c =>
    dayjs(c.dateTime).format('YYYY-MM') === selectedDate.format('YYYY-MM')
  ) || []

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date)
  }

  const handleBackToDashboard = () => {
    window.location.href = '/nurse/dashboard'
  }

  // 상담 추가 정보 렌더링 함수
  const renderConsultationInfo = (consultation: ConsultationType) => (
    <>
      <p className="text-gray-700 text-sm mb-1">{consultation.topic}</p>
      <p className="text-gray-500 text-xs">보호자: {consultation.guardian}</p>
    </>
  )

  // 상담 통계 계산
  const consultationStatistics = [
    {
      title: '총 상담 건수',
      value: currentMonthConsultations.length,
      color: '#1f2937'
    },
    {
      title: '질병 관리',
      value: currentMonthConsultations.filter(c => c.topic.includes('관리')).length,
      color: '#059669'
    },
    {
      title: '일반 상담',
      value: currentMonthConsultations.filter(c => !c.topic.includes('관리') && !c.topic.includes('지도')).length,
      color: '#2563eb'
    },
    {
      title: '지도 상담',
      value: currentMonthConsultations.filter(c => c.topic.includes('지도')).length,
      color: '#7c3aed'
    }
  ]

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">상담 일정 전체보기</h1>
              <p className="text-base text-gray-600">박간호사님의 담당 환자 상담 일정</p>
            </div>
            <Button
              type="link"
              onClick={handleBackToDashboard}
              className="text-blue-600 hover:text-blue-800 text-base"
            >
              → 대시보드로 돌아가기
            </Button>
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* Calendar Section */}
          <Col xs={24} lg={16}>
            <Card
              className="h-full shadow-lg"
              styles={{ body: { padding: '16px' } }}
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
  )
} 