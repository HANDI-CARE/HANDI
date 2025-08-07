import { Card, Timeline, Tag, Button, Divider, Spin } from 'antd'
import { ClockCircleOutlined, MedicineBoxOutlined, UserOutlined } from '@ant-design/icons'
import type { TaskType } from '../../../features/task/domain/Task'
import type { Hospital } from '../../../features/hospital/domain/Hospital'
import type { Consultation } from '../../../features/consultation/domain/Consultation'
import type { PatientList, MedicationTimeType, MedicationSchedule } from '../../../features/patient/domain/Patient'
import dayjs from 'dayjs'
import { Link } from 'react-router'

interface TodayWorkListCardProps {
  tasks: TaskType[]
  hospitalSchedules: Hospital[]
  consultationSchedules: Consultation[]
  patients: PatientList[]
  medicationSchedules: MedicationSchedule[]
  isLoading?: boolean
}

// 시간별 타임라인 생성 (09:00-18:00, 1시간 간격)
const generateTimeSlots = () => {
  const slots = []
  for (let hour = 9; hour <= 18; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`)
  }
  return slots
}

// 복약 시간 정의
const medicationTimes = [
  { time: 'BEFORE_BREAKFAST', icon: '🌅', color: 'orange' },
  { time: 'AFTER_BREAKFAST', icon: '☀️', color: 'yellow' },
  { time: 'BEFORE_LUNCH', icon: '🌤️', color: 'blue' },
  { time: 'AFTER_LUNCH', icon: '🌞', color: 'green' },
  { time: 'BEFORE_DINNER', icon: '🌆', color: 'purple' },
  { time: 'AFTER_DINNER', icon: '🌙', color: 'cyan' },
  { time: 'BEDTIME', icon: '🌃', color: 'magenta' }
]

interface ScheduleItem {
  type: 'hospital' | 'consultation'
  title: string
  patient: string
  time: string
  doctor?: string
  guardian?: string
}

export default function TodayWorkListCard({ 
  tasks, 
  hospitalSchedules, 
  consultationSchedules, 
  patients, 
  medicationSchedules,
  isLoading = false 
}: TodayWorkListCardProps) {
  const timeSlots = generateTimeSlots()
  const today = dayjs()

  // 오늘 일정 필터링
  const todayHospitalSchedules = hospitalSchedules.filter(schedule => 
    dayjs(schedule.appointmentTime).format('YYYY-MM-DD') === today.format('YYYY-MM-DD')
  )
  
  const todayConsultationSchedules = consultationSchedules.filter(schedule => 
    dayjs(schedule.meetingTime).format('YYYY-MM-DD') === today.format('YYYY-MM-DD')
  )

  // 시간별 일정 매핑
  const getSchedulesForTime = (timeSlot: string): ScheduleItem[] => {
    const hour = parseInt(timeSlot.split(':')[0])
    const schedules: ScheduleItem[] = []
    
    // 병원 일정
    todayHospitalSchedules.forEach(schedule => {
      const scheduleHour = dayjs(schedule.appointmentTime).hour()
      if (scheduleHour === hour) {
        schedules.push({
          type: 'hospital',
          title: `${schedule.hospitalName} - ${schedule.department}`,
          patient: schedule.patientName,
          time: dayjs(schedule.appointmentTime).format('HH:mm'),
          doctor: schedule.doctorName
        })
      }
    })
    
    // 상담 일정
    todayConsultationSchedules.forEach(schedule => {
      const scheduleHour = dayjs(schedule.meetingTime).hour()
      if (scheduleHour === hour) {
        schedules.push({
          type: 'consultation',
          title: schedule.title,
          patient: schedule.patientName,
          time: dayjs(schedule.meetingTime).format('HH:mm'),
          guardian: schedule.guardianName
        })
      }
    })
    
    return schedules
  }

  // 특정 시간대에 복약이 필요한 스케줄들 가져오기
  const getSchedulesForMedicationTime = (medicationTime: string) => {
    return medicationSchedules.filter(schedule => 
      schedule.medicationTimes.includes(medicationTime as MedicationTimeType)
    )
  }

  // 복약 시간을 한국어로 변환
  const getMedicationTimeText = (time: MedicationTimeType) => {
    const timeMap = {
      'BEFORE_BREAKFAST': '아침 전',
      'AFTER_BREAKFAST': '아침 후',
      'BEFORE_LUNCH': '점심 전',
      'AFTER_LUNCH': '점심 후',
      'BEFORE_DINNER': '저녁 전',
      'AFTER_DINNER': '저녁 후',
      'BEDTIME': '취침 전'
    }
    return timeMap[time]
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case '위험': return 'red'
      case '주의': return 'orange'
      case '양호': return 'green'
      default: return 'blue'
    }
  }

  return (
    <Card
      title={<span className="text-xl font-semibold">오늘 할 일</span>}
      className="h-full shadow-lg"
      styles={{ body: { padding: '24px' } }}
    >
      {isLoading ? (
        <div className="text-center py-8">
          <Spin size="large" />
          <p className="mt-4 text-gray-500">데이터를 불러오는 중...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 시간별 일정과 복약 관리를 가로로 배치 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 시간별 일정 섹션 */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ClockCircleOutlined className="text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">시간별 일정</h3>
              </div>
              
              <div className="max-h-[500px] overflow-y-auto">
                <Timeline
                  mode="left"
                  items={timeSlots.map(timeSlot => {
                    const schedules = getSchedulesForTime(timeSlot)
                    
                    return {
                      color: schedules.length > 0 ? 'blue' : 'gray',
                      children: (
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-3">
                            <span className="font-semibold text-gray-700 text-base">{timeSlot}</span>
                            {schedules.length > 0 && (
                              <Tag color="cyan" className="font-medium">
                                {schedules.length}개 일정
                              </Tag>
                            )}
                          </div>
                          
                          {schedules.length > 0 ? (
                            <div className="space-y-3">
                              {schedules.map((schedule, index) => (
                                <Card
                                  key={index}
                                  size="small"
                                  className={`border-l-4 shadow-sm hover:shadow-md transition-shadow ${
                                    schedule.type === 'hospital' 
                                      ? 'border-l-blue-500 bg-blue-50' 
                                      : 'border-l-green-500 bg-green-50'
                                  }`}
                                  styles={{ body: { padding: '12px' } }}
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Tag color={schedule.type === 'hospital' ? 'orange' : 'green'} className="font-medium">
                                          {schedule.type === 'hospital' ? '🏥 병원' : '📅 상담'}
                                        </Tag>
                                        <span className="font-semibold text-sm text-gray-800">{schedule.title}</span>
                                      </div>
                                      <div className="text-xs text-gray-600 space-y-1">
                                        <div className="flex items-center gap-1">
                                          <span className="font-medium">환자:</span>
                                          <span>{schedule.patient}</span>
                                        </div>
                                        {schedule.doctor && (
                                          <div className="flex items-center gap-1">
                                            <span className="font-medium">담당의:</span>
                                            <span>{schedule.doctor}</span>
                                          </div>
                                        )}
                                        {schedule.guardian && (
                                          <div className="flex items-center gap-1">
                                            <span className="font-medium">보호자:</span>
                                            <span>{schedule.guardian}</span>
                                          </div>
                                        )}
                                        <div className="flex items-center gap-1">
                                          <span className="font-medium">시간:</span>
                                          <span className="text-gray-800 font-semibold">{schedule.time}</span>
                                        </div>
                                      </div>
                                    </div>
                                    {schedule.type === 'hospital' && (
                                      <Button size="small" type="primary" className="ml-2">
                                        <Link to={`/nurse/hospital-schedules`}>일정보기</Link>
                                      </Button>
                                    )}
                                    {schedule.type === 'consultation' && (
                                      <Button size="small" type="primary" className="ml-2">
                                        <Link to={`/nurse/consultation-schedules`}>일정보기</Link>
                                      </Button>
                                    )}
                                  </div>
                                </Card>
                              ))}
                            </div>
                          ) : (
                            <div className="text-gray-400 text-sm italic text-center py-4 bg-gray-50 rounded-lg">
                              일정 없음
                            </div>
                          )}
                        </div>
                      )
                    }
                  })}
                />
              </div>
            </div>

            {/* 복약 관리 섹션 */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MedicineBoxOutlined className="text-green-600" />
                <h3 className="text-lg font-semibold text-gray-800">복약 관리</h3>
              </div>
              
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {medicationTimes.map((medTime, index) => {
                  const schedulesForTime = getSchedulesForMedicationTime(medTime.time)
                  
                  return (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{medTime.icon}</span>
                          <span className="font-semibold text-gray-800 text-base">{getMedicationTimeText(medTime.time as MedicationTimeType)}</span>
                        </div>
                        {schedulesForTime.length > 0 && (
                          <Tag color={medTime.color as any} className="font-medium px-3 py-1">
                            {schedulesForTime.length}개
                          </Tag>
                        )}
                      </div>
                      
                      {schedulesForTime.length > 0 ? (
                        <div className="space-y-3">
                          {schedulesForTime.map((schedule) => (
                            <div key={schedule.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                              <div className="flex items-center gap-3">
                                <UserOutlined className="text-gray-500 text-lg" />
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-sm text-gray-800">{schedule.seniorName}</span>
                                  <Tag color="blue" className="text-xs">
                                    복약
                                  </Tag>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-xs text-gray-600 bg-white px-3 py-2 rounded border">
                                  <div className="flex items-center gap-1">
                                    <span className="font-medium">{schedule.medicationName}</span>
                                    <span className="text-gray-500">{schedule.description}</span>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button size="small" type="primary" ghost className="text-xs">
                                    복용완료
                                  </Button>
                                  <Button size="small" className="text-xs">
                                    미복용
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-gray-400 text-sm italic text-center py-6 bg-gray-50 rounded-lg">
                          복약이 필요한 환자가 없습니다
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
