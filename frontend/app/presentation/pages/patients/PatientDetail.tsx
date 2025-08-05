import { useParams, useNavigate } from 'react-router'
import { Card, Descriptions, Tag, Button, Row, Col, Spin, Table } from 'antd'
import { ArrowLeftOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { AppLayout } from '../../components/templates/AppLayout'
import { useAuthStore } from '../../stores/authStore'
import { usePatientsForDashboard, usePatientsForGuardian } from '../../../features/patient/application/hooks/usePatients'
import { useHospitals, useHospitalsForGuardian } from '../../../features/hospital/application/hooks/useHospitals'
import { useConsultations, useConsultationsForGuardian } from '../../../features/consultation/application/hooks/useConsultations'
import type { PatientData } from '../../../features/patient/domain/Patient'
import { UserRole } from '../../../features/user/domain/User'

export default function PatientDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  
  // 사용자 역할 확인
  const isNurse = user?.role === UserRole.NURSE
  const isGuardian = user?.role === UserRole.GUARDIAN
  
  // 역할에 따라 적절한 훅 사용
  const { data: nursePatientsData } = usePatientsForDashboard(user?.id || 'mock-nurse-id')
  const { data: guardianPatientsData } = usePatientsForGuardian(user?.id || 'mock-guardian-id')
  
  // 환자 데이터 선택
  const patientsData = isNurse ? nursePatientsData : guardianPatientsData
  const patient = patientsData?.find(p => p.id === id)
  
  // 역할에 따라 적절한 일정 데이터 사용
  const { data: nurseHospitalSchedules } = useHospitals(user?.id || 'mock-nurse-id')
  const { data: guardianHospitalSchedules } = useHospitalsForGuardian(user?.id || 'mock-guardian-id')
  const { data: nurseConsultationSchedules } = useConsultations(user?.id || 'mock-nurse-id')
  const { data: guardianConsultationSchedules } = useConsultationsForGuardian(user?.id || 'mock-guardian-id')
  
  // 현재 환자의 일정 필터링
  const hospitalSchedules = isNurse ? nurseHospitalSchedules : guardianHospitalSchedules
  const consultationSchedules = isNurse ? nurseConsultationSchedules : guardianConsultationSchedules
  
  const patientHospitalSchedules = patient 
    ? hospitalSchedules?.filter(schedule => schedule.patientName === patient.name) || []
    : []
  
  const patientConsultationSchedules = patient
    ? consultationSchedules?.filter(schedule => schedule.patientName === patient.name) || []
    : []

  const getStatusColor = (status: string) => {
    switch (status) {
      case '위험': return 'red'
      case '주의': return 'orange'
      case '양호': return 'green'
      default: return 'blue'
    }
  }

  const handleBack = () => {
    if (isNurse) {
      navigate('/nurse/patients')
    } else if (isGuardian) {
      navigate('/guardian/patients')
    } else {
      navigate('/')
    }
  }

  if (!patient) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center py-8">
            <Spin size="large" />
            <p className="mt-4 text-gray-500">환자 정보를 불러오는 중...</p>
          </div>
        </div>
      </AppLayout>
    )
  }

  // Mock 건강 기록 데이터
  const healthRecords = [
    {
      key: '1',
      date: '2024-01-15',
      bloodPressure: '120/80',
      bloodSugar: '95',
      temperature: '36.5',
      notes: '혈압이 정상 범위에 있습니다.'
    },
    {
      key: '2',
      date: '2024-01-10',
      bloodPressure: '125/85',
      bloodSugar: '102',
      temperature: '36.8',
      notes: '혈당이 약간 높습니다. 식단 조절이 필요합니다.'
    },
    {
      key: '3',
      date: '2024-01-05',
      bloodPressure: '118/78',
      bloodSugar: '88',
      temperature: '36.3',
      notes: '전반적으로 건강 상태가 양호합니다.'
    }
  ]

  // 환자의 실제 복약 스케줄을 사용
  const medications = patient?.medicationSchedule?.map((med, index) => ({
    key: med.id,
    name: med.medicationName,
    dosage: med.dosage,
    frequency: med.frequency,
    time: med.time,
    status: med.isCompleted ? '복용완료' : '복용 중',
    isRequired: med.isRequired
  })) || []

  const healthColumns = [
    {
      title: '날짜',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: '혈압',
      dataIndex: 'bloodPressure',
      key: 'bloodPressure',
    },
    {
      title: '혈당',
      dataIndex: 'bloodSugar',
      key: 'bloodSugar',
    },
    {
      title: '체온',
      dataIndex: 'temperature',
      key: 'temperature',
    },
    {
      title: '비고',
      dataIndex: 'notes',
      key: 'notes',
    }
  ]

  const medicationColumns = [
    {
      title: '약물명',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: any) => (
        <span>
          {name}
          {record.isRequired && <span className="text-red-500 ml-1">*</span>}
        </span>
      )
    },
    {
      title: '용량',
      dataIndex: 'dosage',
      key: 'dosage',
    },
    {
      title: '복용 빈도',
      dataIndex: 'frequency',
      key: 'frequency',
    },
    {
      title: '복용 시간',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: '상태',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => <Tag color="blue">{status}</Tag>
    }
  ]

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* 헤더 */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                icon={<ArrowLeftOutlined />} 
                onClick={handleBack}
                className="flex items-center"
              >
                돌아가기
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {patient.name} 환자 상세 정보
                </h1>
                <p className="text-gray-600 mt-1">환자 ID: {patient.id}</p>
              </div>
            </div>
            
            {/* 간호사만 편집/삭제 버튼 표시 */}
            {isNurse && (
              <div className="flex gap-2">
                <Button icon={<EditOutlined />} type="primary">
                  편집
                </Button>
                <Button icon={<DeleteOutlined />} danger>
                  삭제
                </Button>
              </div>
            )}
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* 환자 기본 정보 */}
          <Col xs={24} lg={12}>
            <Card title="기본 정보" className="shadow-md">
              <Descriptions column={1} bordered>
                <Descriptions.Item label="이름">{patient.name}</Descriptions.Item>
                <Descriptions.Item label="나이">{patient.age}세</Descriptions.Item>
                <Descriptions.Item label="진단">{patient.diagnosis}</Descriptions.Item>
                <Descriptions.Item label="최근 진료일">{patient.lastVisit}</Descriptions.Item>
                <Descriptions.Item label="상태">
                  <Tag color={getStatusColor(patient.status)}>
                    {patient.status}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="참고사항">
                  {patient.note}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>

          {/* 보호자용 일정 정보 */}
          {isGuardian && (
            <Col xs={24} lg={12}>
              <Card title="일정 정보" className="shadow-md">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">병원 일정</h4>
                    {patientHospitalSchedules.length > 0 ? (
                      <div className="space-y-2">
                        {patientHospitalSchedules.slice(0, 3).map((schedule) => (
                          <div key={schedule.id} className="p-2 bg-gray-50 rounded">
                            <div className="text-sm font-medium">{schedule.hospital}</div>
                            <div className="text-xs text-gray-500">{schedule.dateTime}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">예정된 병원 일정이 없습니다.</p>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">상담 일정</h4>
                    {patientConsultationSchedules.length > 0 ? (
                      <div className="space-y-2">
                        {patientConsultationSchedules.slice(0, 3).map((schedule) => (
                          <div key={schedule.id} className="p-2 bg-gray-50 rounded">
                            <div className="text-sm font-medium">{schedule.topic}</div>
                            <div className="text-xs text-gray-500">{schedule.dateTime}</div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">예정된 상담 일정이 없습니다.</p>
                    )}
                  </div>
                </div>
              </Card>
            </Col>
          )}
        </Row>

        {/* 간호사용 건강 기록 */}
        {isNurse && (
          <div className="mt-8">
            <Card title="건강 기록" className="shadow-md">
              <Table 
                columns={healthColumns} 
                dataSource={healthRecords} 
                pagination={false}
                size="small"
              />
            </Card>
          </div>
        )}

        {/* 간호사용 약물 정보 */}
        {isNurse && (
          <div className="mt-8">
            <Card title="복용 중인 약물" className="shadow-md">
              <Table 
                columns={medicationColumns} 
                dataSource={medications} 
                pagination={false}
                size="small"
              />
            </Card>
          </div>
        )}

        {/* 보호자용 상세 일정 */}
        {isGuardian && (
          <div className="mt-8">
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={12}>
                <Card title="병원 일정" className="shadow-md">
                  {patientHospitalSchedules.length > 0 ? (
                    <div className="space-y-3">
                      {patientHospitalSchedules.map((schedule) => (
                        <div key={schedule.id} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium">{schedule.hospital}</div>
                              <div className="text-sm text-gray-600">{schedule.department}</div>
                              <div className="text-sm text-gray-500">{schedule.dateTime}</div>
                            </div>
                            <Tag color="blue">예정</Tag>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">예정된 병원 일정이 없습니다.</p>
                  )}
                </Card>
              </Col>

              <Col xs={24} lg={12}>
                <Card title="상담 일정" className="shadow-md">
                  {patientConsultationSchedules.length > 0 ? (
                    <div className="space-y-3">
                      {patientConsultationSchedules.map((schedule) => (
                        <div key={schedule.id} className="p-3 border rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium">{schedule.topic}</div>
                              <div className="text-sm text-gray-600">보호자: {schedule.guardian}</div>
                              <div className="text-sm text-gray-500">{schedule.dateTime}</div>
                            </div>
                            <Tag color="green">예정</Tag>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">예정된 상담 일정이 없습니다.</p>
                  )}
                </Card>
              </Col>
            </Row>
          </div>
        )}
      </div>
    </AppLayout>
  )
} 