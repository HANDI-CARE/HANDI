import { useState } from 'react'
import { Row, Col, Input as AntInput, Table, Spin, Alert, Pagination } from 'antd'
import { SearchOutlined, UserOutlined } from '@ant-design/icons'
import { AppLayout } from '../../components/templates/AppLayout'
import { Card } from '../../components/atoms'
import PatientCard from '../../components/molecules/PatientCard'
import { getPatientTableColumns } from '../../components/molecules/PatientTableColumns'
import { usePatientsForDashboard } from '../../../features/patient/application/hooks/usePatients'
import { useAuthStore } from '../../stores/authStore'
import type { PatientData } from '../../../features/patient/domain/Patient'
import BackToDashboardButton from './components/BackToDashboardButton'
import { useNavigate } from 'react-router'

const { Search } = AntInput

export default function Patients() {
  const [searchText, setSearchText] = useState('')
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card')
  const [currentPage, setCurrentPage] = useState(1)
  const { user } = useAuthStore()
  
  // 대시보드용 환자 데이터 가져오기
  const { data: patientsData, isLoading, error } = usePatientsForDashboard(user?.id)
  
  const patients = patientsData || []

  const tableColumns = getPatientTableColumns()

  // 검색어가 변경되면 페이지를 1로 리셋
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value)
    setCurrentPage(1)
  }

  // 뷰 모드가 변경되면 페이지를 1로 리셋
  const handleViewModeChange = (mode: 'card' | 'table') => {
    setViewMode(mode)
    setCurrentPage(1)
  }

  // 필터링된 환자 데이터
  const filteredPatients = patients.filter((patient: PatientData) => {
    const matchesSearch = patient.name.toLowerCase().includes(searchText.toLowerCase()) ||
                         patient.diagnosis.toLowerCase().includes(searchText.toLowerCase())
    return matchesSearch
  })

  const navigate = useNavigate()

  // 카드 뷰용 환자 카드 컴포넌트 (PatientData 타입용)
  const DashboardPatientCard = ({ patient }: { patient: PatientData }) => (
    <Card
      hoverable
      onClick={() => navigate(`/nurse/patients/${patient.id}`)}
      className="cursor-pointer"
      title={
        <div className="flex items-center gap-2">
          <UserOutlined />
          <span className="font-semibold">{patient.name}</span>
          <span className="text-sm text-gray-500">({patient.age}세)</span>
        </div>
      }
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">진단:</span>
          <span>{patient.diagnosis}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">최근 진료:</span>
          <span>{patient.lastVisit}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">상태:</span>
          <span className={`px-2 py-1 rounded text-xs ${
            patient.status === '위험' ? 'bg-red-100 text-red-800' :
            patient.status === '주의' ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            {patient.status}
          </span>
        </div>
        <div className="text-xs text-gray-400 mt-2">
          참고사항: {patient.note}
        </div>
      </div>
    </Card>
  )

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">환자 관리</h1>
              <p className="text-gray-600 mt-1">
                담당 환자들의 정보를 관리하고 건강 상태를 확인하세요
              </p>
            </div>
            <BackToDashboardButton />
          </div>
        </div>

        {/* 검색 및 필터 */}
        <Card className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
                <AntInput
                  placeholder="환자 이름, 진단명으로 검색"
                  prefix={<SearchOutlined />}
                  value={searchText}
                  onChange={handleSearchChange}
                  style={{ width: '250px' }}
                  size="large"
                />
              <div className="text-sm text-gray-500 whitespace-nowrap">
                총 {filteredPatients.length}명
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleViewModeChange('card')}
                className={`px-3 py-1 rounded ${
                  viewMode === 'card' 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                카드뷰
              </button>
              <button
                onClick={() => handleViewModeChange('table')}
                className={`px-3 py-1 rounded ${
                  viewMode === 'table' 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                테이블뷰
              </button>
            </div>
          </div>
        </Card>
        {/* 로딩 상태 */}
        {isLoading && (
          <Card className="mb-8">
            <div className="text-center py-8">
              <Spin size="large" />
              <p className="mt-4 text-gray-500">환자 정보를 불러오는 중...</p>
            </div>
          </Card>
        )}

        {/* 에러 상태 */}
        {error && (
          <Alert
            message="데이터 로딩 실패"
            description="환자 정보를 불러오는 중 오류가 발생했습니다. 다시 시도해주세요."
            type="error"
            showIcon
            className="mb-8"
          />
        )}

        {/* 환자 목록 */}
        {!isLoading && !error && (
          <div className="mt-8">
            {viewMode === 'card' ? (
              <Card className="shadow-lg">
                <Row gutter={[24, 24]}>
                  {filteredPatients.map((patient: PatientData) => (
                    <Col xs={24} sm={12} lg={8} xl={6} key={patient.id}>
                      <DashboardPatientCard patient={patient} />
                    </Col>
                  ))}
                </Row>
              </Card>
            ) : (
              <Card className="shadow-lg">
                  <Table
                    columns={tableColumns}
                    dataSource={filteredPatients}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                  />
              </Card>
            )}
          </div>
        )}

        {filteredPatients.length === 0 && searchText && (
          <Card className="shadow-lg">
            <div className="text-center py-8">
              <UserOutlined className="text-4xl text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-500 mb-2">
                검색 결과가 없습니다
              </h3>
              <p className="text-gray-400">
                다른 검색어로 다시 시도해보세요
              </p>
            </div>
          </Card>
        )}
      </div>
    </AppLayout>
  )
} 