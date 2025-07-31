import { Card } from '../atoms/Card'
import HospitalScheduleItem from '../molecules/HospitalScheduleItem'
import type { HospitalScheduleData } from '../../../features/patient/domain/Patient'

export default function HospitalScheduleCard({ schedules }: { schedules: HospitalScheduleData[] }) {
  return (
    <Card
      title={<span className="text-xl font-semibold">병원 일정</span>}
      extra={
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.location.href = '/nurse/hospital-schedules';
          }}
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
          <HospitalScheduleItem key={schedule.id} {...schedule} />
        ))}
      </div>
    </Card>
  );
}
