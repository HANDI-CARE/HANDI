import { BuildOutlined } from '@ant-design/icons'
import { Card } from '../atoms'
import dayjs from 'dayjs'

interface HospitalScheduleItemProps {
  patientName: string
  hospital: string
  department: string
  dateTime: string
}

export default function HospitalScheduleItem({ patientName, hospital, department, dateTime }: HospitalScheduleItemProps) {
  return (
    <Card
      className="mb-2 h-[120px] transition-colors"
      styles={{ body: { backgroundColor: "#f9fafb", height: "100%" } }}
    >
      <div className="flex justify-between items-start h-full">
        <div className="flex items-start gap-2">
          <BuildOutlined style={{ fontSize: '20px', marginTop: 4 }} />
          <div>
            <div className="font-semibold">{patientName}</div>
            <div className="text-gray-500 text-sm">{hospital}</div>
            <div className="text-gray-500 text-sm">{department}</div>
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold">{dayjs(dateTime).format('YYYY-MM-DD HH:mm')}</div>
        </div>
      </div>
    </Card>
  )
} 