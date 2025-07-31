import { useState } from 'react'
import { Row, Col, Card, Button } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { AppLayout } from '../../components/templates/AppLayout'
import { useAuthStore } from '../../stores/authStore'
import { useHospitals } from '../../../features/hospital/application/hooks/useHospitals'
import GenericCalendar from '../../components/organisms/GenericCalendar'
import GenericDetailList from '../../components/organisms/GenericDetailList'
import GenericStatistics from '../../components/organisms/GenericStatistics'
import type { HospitalType } from '../../../features/hospital/domain/Hospital'

export default function HospitalSchedules() {
  const { user } = useAuthStore()
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs('2024-01-23'))
  const { data: hospitals, isLoading } = useHospitals(user?.id)

  const selectedDateHospitals = hospitals?.filter(h =>
    dayjs(h.dateTime).format('YYYY-MM-DD') === selectedDate.format('YYYY-MM-DD')
  ) || []

  const currentMonthHospitals = hospitals?.filter(h =>
    dayjs(h.dateTime).format('YYYY-MM') === selectedDate.format('YYYY-MM')
  ) || []

  const handleDateSelect = (date: Dayjs) => {
    setSelectedDate(date)
  }

  const handleBackToDashboard = () => {
    window.location.href = '/nurse/dashboard'
  }

  // 병원 추가 정보 렌더링 함수
  const renderHospitalInfo = (hospital: HospitalType) => (
    <>
      <p className="text-gray-700 text-sm mb-1">{hospital.hospital}</p>
      <p className="text-gray-600 text-sm mb-1">{hospital.department}</p>
      <p className="text-gray-500 text-xs">담당의: {hospital.doctor}</p>
    </>
  )

  // 병원 통계 계산
  const hospitalStatistics = [
    {
      title: '총 병원 일정',
      value: currentMonthHospitals.length,
      color: '#1f2937'
    },
    {
      title: '내과',
      value: currentMonthHospitals.filter(h => h.department.includes('내과')).length,
      color: '#059669'
    },
    {
      title: '외과',
      value: currentMonthHospitals.filter(h => h.department.includes('외과')).length,
      color: '#2563eb'
    },
    {
      title: '신경과',
      value: currentMonthHospitals.filter(h => h.department.includes('신경')).length,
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
              <h1 className="text-2xl font-bold text-gray-900 mb-1">병원 일정 전체보기</h1>
              <p className="text-base text-gray-600">박간호사님의 담당 환자 병원 일정</p>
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
  )
} 