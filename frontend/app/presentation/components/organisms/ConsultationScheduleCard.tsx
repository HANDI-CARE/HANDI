import { Card } from '../atoms/Card'
import { Spin } from 'antd'
import ConsultationScheduleItem from '../molecules/ConsultationScheduleItem'
import GuardianConsultationScheduleItem from '../molecules/GuardianConsultationScheduleItem'
import type { Consultation } from '../../../features/consultation/domain/Consultation'

interface ConsultationScheduleCardProps {
  schedules: Consultation[]
  isLoading?: boolean
  linkTo?: string
  useGuardianItem?: boolean
}

export default function ConsultationScheduleCard({ 
  schedules, 
  isLoading = false, 
  linkTo = '/nurse/consultation-schedules',
  useGuardianItem = false 
}: ConsultationScheduleCardProps) {
  const ScheduleItem = useGuardianItem ? GuardianConsultationScheduleItem : ConsultationScheduleItem

  return (
    <Card
      title={<span className="text-xl font-semibold">상담 일정</span>}
      extra={
        <a
          href="#"
          onClick={(e) => { 
            e.preventDefault(); 
            window.location.href = linkTo; 
          }}
          className="text-blue-600 hover:text-blue-800 text-sm hover:underline"
        >
          전체보기 →
        </a>
      }
      className="h-full shadow-lg"
      styles={{ body: { padding: '24px' } }}
    >
      {isLoading ? (
        <div className="text-center py-8">
          <Spin size="large" />
          <p className="mt-4 text-gray-500">데이터를 불러오는 중...</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-h-[392px] overflow-y-auto">
          {schedules.map((schedule) => (
            <ScheduleItem key={schedule.id} consultation={schedule} />
          ))}
        </div>
      )}
    </Card>
  );
}
