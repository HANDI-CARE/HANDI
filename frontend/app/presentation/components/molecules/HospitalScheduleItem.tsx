import { BuildOutlined } from '@ant-design/icons'
import { Card } from '../atoms'
import dayjs from 'dayjs'
import type { Hospital } from '../../../features/hospital/domain/Hospital'

interface HospitalScheduleItemProps {
  hospital: Hospital
}

export default function HospitalScheduleItem({ hospital }: HospitalScheduleItemProps) {
  return (
    <Card
      className="mb-2 h-[120px] transition-colors"
      styles={{ body: { backgroundColor: "#f9fafb", height: "100%" } }}
    >
      <div className="flex justify-between items-start h-full">
        <div className="flex items-start gap-2">
          <BuildOutlined style={{ fontSize: '20px', marginTop: 4 }} />
          <div>
            <div className="font-semibold">{hospital.patientName}</div>
            <div className="text-gray-500 text-sm">{hospital.hospitalName}</div>
            <div className="text-gray-500 text-sm">{hospital.department}</div>
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold">{dayjs(hospital.appointmentTime).format('YYYY-MM-DD HH:mm')}</div>
          <div className="text-gray-500 text-sm">{hospital.doctorName}</div>
        </div>
      </div>
    </Card>
  )
} 