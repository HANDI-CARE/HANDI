import { ExclamationCircleOutlined, WarningOutlined, CheckCircleOutlined } from '@ant-design/icons'
import type { PatientData } from '../../../features/patient/domain/Patient'

interface RegisteredPatientItemProps extends PatientData {}

export default function RegisteredPatientItem({ name, note, status }: RegisteredPatientItemProps) {
  const getStatusIcon = () => {
    switch (status) {
      case '위험':
        return <ExclamationCircleOutlined className="text-red-500 text-lg" />
      case '주의':
        return <WarningOutlined className="text-yellow-500 text-lg" />
      case '양호':
        return <CheckCircleOutlined className="text-green-500 text-lg" />
      default:
        return <WarningOutlined className="text-yellow-500 text-lg" />
    }
  }

  const getStatusText = () => {
    switch (status) {
      case '위험':
        return '위험'
      case '주의':
        return '주의요망'
      case '양호':
        return '양호'
      default:
        return '주의요망'
    }
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-gray-900">{name}</span>
        </div>
        <p className="text-sm text-gray-600">{note || '주의 사항 요약'}</p>
      </div>
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <span className="text-sm font-medium text-gray-700">{getStatusText()}</span>
      </div>
    </div>
  )
} 