import { Badge as AntBadge } from 'antd'

interface CalendarItemProps {
  item: {
    id: number
    patientName: string
    title?: string
    guardianName?: string
    employeeName?: string
    meetingTime?: string
    appointmentTime?: string
    dateTime?: string
    seniorId?: string
    hospitalName?: string
    department?: string
    doctorName?: string
    status?: string
    note?: string
    [key: string]: any
  }
  isSelected?: boolean
}

export default function CalendarItem({ item, isSelected = false }: CalendarItemProps) {
  return (
    <AntBadge
      status="default"
      text={
        <span className="text-xs">
          {item.patientName}
        </span>
      }
    />
  )
} 