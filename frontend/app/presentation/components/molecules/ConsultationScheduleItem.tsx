import { MessageOutlined } from '@ant-design/icons'
import { Card } from '../atoms'
import type { ConsultationScheduleData } from '../../../features/patient/domain/Patient' // 환자 상담 일정 데이터 타입을 받아와서 인터페이스 재정의하지 말고 매개변수로 쓰자
import dayjs from 'dayjs'

// interface ConsultationScheduleItemProps {
//   patientName: string
//   topic: string
//   guardian: string
//   dateTime: string
// }
type ConsultationScheduleItemProps = ConsultationScheduleData

export default function ConsultationScheduleItem({ patientName, topic, guardian, dateTime }: ConsultationScheduleItemProps) {
  return (
    <Card
      className="mb-2 h-[120px] transition-colors"
      styles={{ body: { backgroundColor: "#f9fafb", height: "100%" } }}
    >
      <div className="flex justify-between items-start h-full">
        <div className="flex items-start gap-2">
          <MessageOutlined style={{ fontSize: '20px', marginTop: 4 }} />
          <div>
            <div className="font-semibold">{patientName}</div>
            <div className="text-gray-500 text-sm">{topic}</div>
            <div className="text-gray-400 text-xs">보호자: {guardian}</div>
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold">{dayjs(dateTime).format('YYYY-MM-DD HH:mm')}</div>
        </div>
      </div>
    </Card>
  )
} 