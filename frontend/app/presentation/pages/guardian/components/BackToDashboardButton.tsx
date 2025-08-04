import { Button } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'

interface BackToDashboardButtonProps {
  className?: string
}

export default function BackToDashboardButton({ className = '' }: BackToDashboardButtonProps) {
  return (
    <Button 
      type="primary" 
      icon={<ArrowLeftOutlined />}
      onClick={() => window.location.href = '/guardian/dashboard'}
      className={`flex items-center gap-2 ${className}`}
    >
      대시보드로 돌아가기
    </Button>
  )
} 