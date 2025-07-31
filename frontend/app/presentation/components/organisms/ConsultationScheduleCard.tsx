import { Card } from '../atoms/Card'
import ConsultationScheduleItem from '../molecules/ConsultationScheduleItem'
import type { ConsultationScheduleData } from '../../../features/patient/domain/Patient'

type ConsultationScheduleCardProps = ConsultationScheduleData[];

export default function ConsultationScheduleCard({ schedules }: { schedules: ConsultationScheduleCardProps }) {
  return (
    <Card
      title={<span className="text-xl font-semibold">상담 일정</span>}
      extra={
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); window.location.href = '/nurse/consultation-schedules'; }}
          className="text-blue-600 hover:text-blue-800 text-sm hover:underline"
        >
          전체보기 →
        </a>
      }
      className="h-full shadow-lg"
      styles={{ body: { padding: '24px' } }}
    >
      <div className="flex flex-col gap-4 max-h-[392px] overflow-y-auto">
        {schedules.map((schedule) => (
          <ConsultationScheduleItem key={schedule.id} {...schedule} />
        ))}
      </div>
    </Card>
  );
}
