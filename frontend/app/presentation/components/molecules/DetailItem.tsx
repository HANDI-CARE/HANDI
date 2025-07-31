import { Button, Space } from 'antd'
import { Badge } from '../atoms'
import dayjs from 'dayjs'

interface DetailItemProps {
  item: {
    id: string
    patientName: string
    dateTime: string
    status: '위험' | '주의' | '양호'
    [key: string]: any
  }
  renderAdditionalInfo?: (item: any) => React.ReactNode
  primaryButtonText?: string
  secondaryButtonText?: string
}

export default function DetailItem({ 
  item, 
  renderAdditionalInfo,
  primaryButtonText = "상세보기",
  secondaryButtonText = "수정"
}: DetailItemProps) {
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
    <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge
              status={getStatusBadge(item.status || '양호')}
              text={
                <span className="text-base font-semibold text-gray-900">
                  {item.patientName}
                </span>
              }
            />
          </div>
          {renderAdditionalInfo && renderAdditionalInfo(item)}
        </div>
        <div className="text-right ml-3">
          <div className="text-gray-600 text-base font-medium">
            {dayjs(item.dateTime).format('HH:mm')}
          </div>
        </div>
      </div>
      <Space size="small">
        <Button type="primary" size="small" className="px-4">
          {primaryButtonText}
        </Button>
        <Button size="small" className="px-4">
          {secondaryButtonText}
        </Button>
      </Space>
    </div>
  )
} 