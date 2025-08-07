import { Calendar, Badge, Tooltip, Card, Row, Col, Progress, Tag, Divider } from 'antd'
import { VideoCameraOutlined, PhoneOutlined, UserOutlined, StarOutlined, FireOutlined, HeartOutlined } from '@ant-design/icons'
import type { CalendarProps } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { AppLayout } from '../../components/templates/AppLayout'

// 상담 데이터 타입 정의
interface ConsultationItem {
  time: string
  patient: string
  type: 'video' | 'phone' | 'visit'
  status: 'confirmed' | 'pending' | 'completed'
  urgent: boolean
  priority?: 'high' | 'medium' | 'low'
  duration?: number
}

// 샘플 상담 데이터
const consultationData: Record<string, ConsultationItem[]> = {
  '2025-08-02': [
    { time: '09:00', patient: '김환자', type: 'video', status: 'confirmed', urgent: false, priority: 'high', duration: 30 },
    { time: '14:00', patient: '이할머니', type: 'phone', status: 'pending', urgent: true, priority: 'high', duration: 45 },
    { time: '16:30', patient: '박할아버지', type: 'visit', status: 'completed', urgent: false, priority: 'medium', duration: 60 }
  ],
  '2025-08-03': [
    { time: '10:00', patient: '최환자', type: 'video', status: 'confirmed', urgent: false, priority: 'medium', duration: 30 },
    { time: '15:00', patient: '정할머니', type: 'phone', status: 'confirmed', urgent: false, priority: 'low', duration: 20 }
  ],
  '2025-08-05': [
    { time: '11:00', patient: '강환자', type: 'video', status: 'pending', urgent: true, priority: 'high', duration: 45 },
    { time: '13:00', patient: '윤할아버지', type: 'visit', status: 'confirmed', urgent: false, priority: 'medium', duration: 60 },
    { time: '14:30', patient: '임할머니', type: 'phone', status: 'confirmed', urgent: false, priority: 'low', duration: 30 },
    { time: '16:00', patient: '송환자', type: 'video', status: 'pending', urgent: false, priority: 'medium', duration: 30 }
  ]
}

export default function CalendarDemo() {
  // 상담 데이터 가져오기
  const getConsultationData = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD')
    return consultationData[dateStr] || []
  }

  // 날짜 셀 스타일링
  const getDateCellStyle = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    const today = dayjs()
    const isToday = date.isSame(today, 'day')
    const hasUrgent = appointments.some(apt => apt.urgent)
    
    if (isToday) {
      return { 
        backgroundColor: '#e6f4ff', 
        border: '2px solid #1890ff',
        borderRadius: '8px'
      }
    }
    if (hasUrgent) {
      return { 
        backgroundColor: '#fff2f0',
        border: '1px solid #ff7875'
      }
    }
    return {}
  }

  // 방법 1: 상세한 상담 정보 표시
  const detailedCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    
    if (appointments.length === 0) return null

    return (
      <div className="relative" style={getDateCellStyle(date)}>
        <div className="space-y-1 p-1">
          {appointments.slice(0, 3).map((apt, index) => (
            <div
              key={index}
              className={`text-xs p-1 rounded-sm border-l-2 ${
                apt.type === 'video' ? 'bg-blue-50 border-blue-400 text-blue-800' :
                apt.type === 'phone' ? 'bg-green-50 border-green-400 text-green-800' :
                'bg-purple-50 border-purple-400 text-purple-800'
              } ${apt.urgent ? 'ring-1 ring-red-300 animate-pulse' : ''}`}
            >
              <div className="flex items-center gap-1">
                {apt.type === 'video' && <VideoCameraOutlined />}
                {apt.type === 'phone' && <PhoneOutlined />}
                {apt.type === 'visit' && <UserOutlined />}
                <span className="font-medium">{apt.time}</span>
              </div>
              <div className="truncate">{apt.patient}</div>
            </div>
          ))}
          {appointments.length > 3 && (
            <div className="text-xs text-gray-500 text-center bg-gray-50 rounded px-1">
              +{appointments.length - 3}개 더
            </div>
          )}
        </div>
        
        {/* 긴급 상담 표시 */}
        {appointments.some(apt => apt.urgent) && (
          <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
        )}
      </div>
    )
  }

  // 방법 2: 컴팩트한 도트 표시
  const compactCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    
    if (appointments.length === 0) return null

    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {appointments.map((apt, idx) => (
          <Tooltip key={idx} title={`${apt.time} ${apt.patient} (${apt.type})`}>
            <div 
              className={`w-3 h-3 rounded-full ${
                apt.type === 'video' ? 'bg-blue-500' :
                apt.type === 'phone' ? 'bg-green-500' : 'bg-purple-500'
              } ${apt.urgent ? 'ring-2 ring-red-300' : ''}`}
            />
          </Tooltip>
        ))}
      </div>
    )
  }

  // 방법 3: Badge 표시
  const badgeCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    
    if (appointments.length === 0) return null

    return (
      <ul className="events space-y-0.5">
        {appointments.slice(0, 2).map((apt: ConsultationItem, index: number) => (
          <li key={index}>
            <Badge 
              status={
                apt.status === 'completed' ? 'success' : 
                apt.status === 'pending' ? 'warning' : 'processing'
              }
              text={
                <span className="text-xs">
                  {apt.time} {apt.patient}
                </span>
              }
            />
          </li>
        ))}
        {appointments.length > 2 && (
          <li className="text-xs text-gray-500">+{appointments.length - 2}개 더</li>
        )}
      </ul>
    )
  }

  // 방법 4: 형광펜 스타일 (선택한 날짜 하이라이트)
  const highlightCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    const today = dayjs()
    const isToday = date.isSame(today, 'day')
    const isSelected = date.day() === 2 || date.day() === 3 // 예시: 화요일, 수요일 선택
    
    if (appointments.length === 0) {
      return isSelected ? (
        <div className="w-full h-full bg-yellow-200 bg-opacity-60 rounded-sm flex items-center justify-center">
          <span className="text-xs text-yellow-800 font-medium">선택됨</span>
        </div>
      ) : null
    }

    return (
      <div className={`w-full h-full p-1 ${isSelected ? 'bg-yellow-200 bg-opacity-60' : ''}`}>
        <div className="space-y-1">
          {appointments.map((apt: ConsultationItem, index: number) => (
            <div
              key={index}
              className={`text-xs p-1 rounded-sm border-l-4 ${
                apt.type === 'video' ? 'bg-blue-100 border-blue-500' :
                apt.type === 'phone' ? 'bg-green-100 border-green-500' :
                'bg-purple-100 border-purple-500'
              } ${apt.urgent ? 'ring-2 ring-red-300' : ''}`}
            >
              <div className="font-medium">{apt.time}</div>
              <div className="truncate">{apt.patient}</div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // 방법 5: 프로그레스 바 스타일
  const progressCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    
    if (appointments.length === 0) return null

    const totalDuration = appointments.reduce((sum, apt) => sum + (apt.duration || 30), 0)
    const maxDuration = 480 // 8시간 기준
    const progressPercent = Math.min((totalDuration / maxDuration) * 100, 100)

    return (
      <div className="w-full h-full p-1">
        <div className="mb-1">
          <Progress 
            percent={progressPercent} 
            size="small" 
            showInfo={false}
            strokeColor={
              progressPercent > 80 ? '#ff4d4f' :
              progressPercent > 60 ? '#faad14' : '#52c41a'
            }
          />
        </div>
        <div className="text-xs text-gray-600">
          {appointments.length}개 상담
        </div>
        <div className="text-xs text-gray-500">
          {totalDuration}분
        </div>
      </div>
    )
  }

  // 방법 6: 아이콘 중심 스타일
  const iconCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    
    if (appointments.length === 0) return null

    const videoCount = appointments.filter(apt => apt.type === 'video').length
    const phoneCount = appointments.filter(apt => apt.type === 'phone').length
    const visitCount = appointments.filter(apt => apt.type === 'visit').length
    const urgentCount = appointments.filter(apt => apt.urgent).length

    return (
      <div className="w-full h-full p-1">
        <div className="flex flex-wrap gap-1 justify-center">
          {videoCount > 0 && (
            <Tooltip title={`화상 상담 ${videoCount}개`}>
              <div className="flex items-center gap-1 bg-blue-100 px-1 py-0.5 rounded text-xs">
                <VideoCameraOutlined className="text-blue-600" />
                <span className="text-blue-800">{videoCount}</span>
              </div>
            </Tooltip>
          )}
          {phoneCount > 0 && (
            <Tooltip title={`전화 상담 ${phoneCount}개`}>
              <div className="flex items-center gap-1 bg-green-100 px-1 py-0.5 rounded text-xs">
                <PhoneOutlined className="text-green-600" />
                <span className="text-green-800">{phoneCount}</span>
              </div>
            </Tooltip>
          )}
          {visitCount > 0 && (
            <Tooltip title={`방문 상담 ${visitCount}개`}>
              <div className="flex items-center gap-1 bg-purple-100 px-1 py-0.5 rounded text-xs">
                <UserOutlined className="text-purple-600" />
                <span className="text-purple-800">{visitCount}</span>
              </div>
            </Tooltip>
          )}
        </div>
        {urgentCount > 0 && (
          <div className="flex justify-center mt-1">
            <Tooltip title={`긴급 상담 ${urgentCount}개`}>
              <FireOutlined className="text-red-500 text-sm animate-pulse" />
            </Tooltip>
          </div>
        )}
      </div>
    )
  }

  // 방법 7: 태그 스타일
  const tagCellRender = (date: Dayjs) => {
    const appointments = getConsultationData(date)
    
    if (appointments.length === 0) return null

    return (
      <div className="w-full h-full p-1">
        <div className="flex flex-wrap gap-1">
          {appointments.slice(0, 3).map((apt: ConsultationItem, index: number) => (
            <Tag
              key={index}
              color={
                apt.type === 'video' ? 'blue' :
                apt.type === 'phone' ? 'green' : 'purple'
              }
              className="text-xs"
            >
              {apt.time}
            </Tag>
          ))}
        </div>
        {appointments.length > 3 && (
          <div className="text-xs text-gray-500 mt-1">
            +{appointments.length - 3}개 더
          </div>
        )}
      </div>
    )
  }

  // 커스텀 헤더
  const customHeaderRender = ({ value, type, onChange, onTypeChange }) => {
    return (
      <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onChange(value.subtract(1, type))}
            className="text-white hover:text-gray-200 text-xl"
          >
            ◀
          </button>
          <h2 className="text-xl font-bold">
            {value.format('YYYY년 MM월')} 상담 일정
          </h2>
          <button 
            onClick={() => onChange(value.add(1, type))}
            className="text-white hover:text-gray-200 text-xl"
          >
            ▶
          </button>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => onTypeChange('month')}
            className={`px-3 py-1 rounded ${type === 'month' ? 'bg-white text-blue-500' : 'text-white border border-white'}`}
          >
            월별
          </button>
          <button 
            onClick={() => onTypeChange('year')}
            className={`px-3 py-1 rounded ${type === 'year' ? 'bg-white text-blue-500' : 'text-white border border-white'}`}
          >
            연도별
          </button>
        </div>
      </div>
    )
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            📅 캘린더 커스터마이징 데모
          </h1>
          <p className="text-gray-600 mb-4">
            Ant Design 캘린더로 구현 가능한 다양한 스타일을 확인해보세요. 
            각 스타일은 <code>cellRender</code> 함수를 통해 완전히 커스터마이징할 수 있습니다.
          </p>
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">🎨 커스터마이징 가능 영역</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>셀 내용</strong>: 완전한 JSX 렌더링 (아이콘, 텍스트, 컴포넌트)</li>
              <li>• <strong>배경 스타일</strong>: 색상, 그라데이션, 투명도, 테두리</li>
              <li>• <strong>애니메이션</strong>: 호버 효과, 트랜지션, 키프레임</li>
              <li>• <strong>레이아웃</strong>: 그리드, 플렉스, 절대 위치</li>
              <li>• <strong>인터랙션</strong>: 클릭, 호버, 드래그 이벤트</li>
              <li>• <strong>데이터 시각화</strong>: 프로그레스 바, 차트, 히트맵</li>
            </ul>
          </div>
        </div>

        <Row gutter={[16, 16]}>
          {/* 상세 정보 표시 캘린더 */}
          <Col xs={24} lg={12}>
            <Card 
              title="📋 상세 정보 표시" 
              className="h-full"
              extra={<span className="text-sm text-gray-500">추천 스타일</span>}
            >
              <Calendar 
                fullscreen={false}
                cellRender={(current, info) => {
                  if (info.type === 'date') return detailedCellRender(current)
                  return info.originNode
                }}
                className="detailed-calendar"
              />
            </Card>
          </Col>

          {/* 컴팩트 도트 표시 캘린더 */}
          <Col xs={24} lg={12}>
            <Card title="🔴 컴팩트 도트 표시" className="h-full">
              <Calendar 
                fullscreen={false}
                cellRender={(current, info) => {
                  if (info.type === 'date') return compactCellRender(current)
                  return info.originNode
                }}
                className="compact-calendar"
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          {/* 형광펜 스타일 캘린더 */}
          <Col xs={24} lg={12}>
            <Card title="🟡 형광펜 하이라이트" className="h-full">
              <Calendar 
                fullscreen={false}
                cellRender={(current, info) => {
                  if (info.type === 'date') return highlightCellRender(current)
                  return info.originNode
                }}
                className="highlight-calendar"
              />
            </Card>
          </Col>

          {/* 프로그레스 바 스타일 캘린더 */}
          <Col xs={24} lg={12}>
            <Card title="📊 프로그레스 바" className="h-full">
              <Calendar 
                fullscreen={false}
                cellRender={(current, info) => {
                  if (info.type === 'date') return progressCellRender(current)
                  return info.originNode
                }}
                className="progress-calendar"
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          {/* 아이콘 중심 캘린더 */}
          <Col xs={24} lg={12}>
            <Card title="🎯 아이콘 중심" className="h-full">
              <Calendar 
                fullscreen={false}
                cellRender={(current, info) => {
                  if (info.type === 'date') return iconCellRender(current)
                  return info.originNode
                }}
                className="icon-calendar"
              />
            </Card>
          </Col>

          {/* 태그 스타일 캘린더 */}
          <Col xs={24} lg={12}>
            <Card title="🏷️ 태그 스타일" className="h-full">
              <Calendar 
                fullscreen={false}
                cellRender={(current, info) => {
                  if (info.type === 'date') return tagCellRender(current)
                  return info.originNode
                }}
                className="tag-calendar"
              />
            </Card>
          </Col>
        </Row>

        {/* 풀사이즈 커스텀 헤더 캘린더 */}
        <Card title="🎨 커스텀 헤더 + Badge 표시">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <Calendar 
              cellRender={(current, info) => {
                if (info.type === 'date') return badgeCellRender(current)
                return info.originNode
              }}
              headerRender={customHeaderRender}
              className="custom-header-calendar"
            />
          </div>
        </Card>

        {/* 범례 */}
        <Card title="📖 범례">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium text-gray-700">상담 유형</h4>
              <div className="flex items-center gap-2">
                <VideoCameraOutlined className="text-blue-500" />
                <span className="text-sm">화상 상담</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneOutlined className="text-green-500" />
                <span className="text-sm">전화 상담</span>
              </div>
              <div className="flex items-center gap-2">
                <UserOutlined className="text-purple-500" />
                <span className="text-sm">방문 상담</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-700">상담 상태</h4>
              <div className="flex items-center gap-2">
                <Badge status="success" />
                <span className="text-sm">완료</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge status="processing" />
                <span className="text-sm">확정</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge status="warning" />
                <span className="text-sm">대기</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-700">특별 표시</h4>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm">긴급 상담</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-blue-500 rounded"></div>
                <span className="text-sm">오늘</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-200 bg-opacity-60 rounded"></div>
                <span className="text-sm">선택된 날짜</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-gray-700">스타일 유형</h4>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm">도트 스타일</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-2 bg-gradient-to-r from-green-400 to-blue-500 rounded"></div>
                <span className="text-sm">프로그레스 바</span>
              </div>
              <div className="flex items-center gap-2">
                <Tag color="blue" className="text-xs">태그</Tag>
                <span className="text-sm">태그 스타일</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <style jsx>{`
        .detailed-calendar .ant-picker-cell-selected .ant-picker-calendar-date {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        
        .detailed-calendar .ant-picker-calendar-date:hover {
          background: #f0f8ff;
          transform: scale(1.02);
          transition: all 0.2s;
        }
        
        .compact-calendar .ant-picker-calendar-date {
          height: 60px;
        }
        
        .custom-header-calendar .ant-picker-calendar-date-today {
          border: 2px solid #1890ff !important;
          border-radius: 8px;
        }
      `}</style>
    </AppLayout>
  )
}