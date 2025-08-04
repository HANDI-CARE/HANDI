import { Badge as AntBadge } from 'antd'

interface CalendarItemProps {
  item: {
    id: string
    patientName: string
    status: '위험' | '주의' | '양호'
    [key: string]: any
  }
  isSelected?: boolean
}

export default function CalendarItem({ item, isSelected = false }: CalendarItemProps) {
  // 환자 상태에 따른 Badge status 매핑
  const getStatusBadge = (status: string) => {
    switch (status) {
      case '위험':
        return 'error' as const
      case '주의':
        return 'warning' as const
      case '양호':
        return 'success' as const
      default:
        return 'default' as const
    }
  }

  return (
    <AntBadge
      status={getStatusBadge(item.status || '양호')}
      text={
        <span className="text-xs">
          {item.patientName}
        </span>
      }
    />
  )
} 