import React, { useState, useCallback } from 'react'
import { Calendar, Badge, Tooltip, Card, Row, Col, message } from 'antd'
import { VideoCameraOutlined, PhoneOutlined, UserOutlined, DragOutlined } from '@ant-design/icons'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import type { CalendarProps } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { AppLayout } from '../../components/templates/AppLayout'

// 상담 데이터 타입 정의
interface Consultation {
  id: string
  time: string
  patient: string
  type: 'video' | 'phone' | 'visit'
  status: 'confirmed' | 'pending' | 'completed'
  urgent: boolean
}

// 드래그 아이템 타입 정의
interface DragItem {
  type: string
  consultation: Consultation
  sourceDate: string
}

// 초기 상담 데이터
const initialConsultationData: Record<string, Consultation[]> = {
  '2025-08-02': [
    { id: '1', time: '09:00', patient: '김환자', type: 'video', status: 'confirmed', urgent: false },
    { id: '2', time: '14:00', patient: '이할머니', type: 'phone', status: 'pending', urgent: true },
    { id: '3', time: '16:30', patient: '박할아버지', type: 'visit', status: 'completed', urgent: false }
  ],
  '2025-08-03': [
    { id: '4', time: '10:00', patient: '최환자', type: 'video', status: 'confirmed', urgent: false },
    { id: '5', time: '15:00', patient: '정할머니', type: 'phone', status: 'confirmed', urgent: false }
  ],
  '2025-08-05': [
    { id: '6', time: '11:00', patient: '강환자', type: 'video', status: 'pending', urgent: true },
    { id: '7', time: '13:00', patient: '윤할아버지', type: 'visit', status: 'confirmed', urgent: false },
    { id: '8', time: '14:30', patient: '임할머니', type: 'phone', status: 'confirmed', urgent: false },
    { id: '9', time: '16:00', patient: '송환자', type: 'video', status: 'pending', urgent: false }
  ]
}

// 드래그 가능한 상담 아이템 컴포넌트
const DraggableConsultationItem: React.FC<{
  consultation: Consultation
  date: string
  onMove: (consultation: Consultation, sourceDate: string, targetDate: string) => void
}> = ({ consultation, date, onMove }) => {
  const [{ isDragging }, drag] = useDrag({
    type: 'consultation',
    item: { 
      type: 'consultation', 
      consultation, 
      sourceDate: date 
    } as DragItem,
    collect: (monitor) => ({
      isDragging: monitor.isDragging()
    })
  })

  const getTypeIcon = () => {
    switch (consultation.type) {
      case 'video': return <VideoCameraOutlined />
      case 'phone': return <PhoneOutlined />
      case 'visit': return <UserOutlined />
    }
  }

  const getTypeColor = () => {
    switch (consultation.type) {
      case 'video': return 'bg-blue-50 border-blue-400 text-blue-800'
      case 'phone': return 'bg-green-50 border-green-400 text-green-800'
      case 'visit': return 'bg-purple-50 border-purple-400 text-purple-800'
    }
  }

  return (
    <div
      ref={drag}
      className={`
        text-xs p-2 rounded-md border-l-3 cursor-move transition-all duration-200
        ${getTypeColor()}
        ${consultation.urgent ? 'ring-1 ring-red-300 animate-pulse' : ''}
        ${isDragging ? 'opacity-50 transform scale-95' : 'hover:shadow-md hover:scale-105'}
      `}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          {getTypeIcon()}
          <span className="font-medium">{consultation.time}</span>
          <DragOutlined className="text-gray-400 ml-1" />
        </div>
        {consultation.urgent && (
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
        )}
      </div>
      <div className="truncate mt-1 font-medium">{consultation.patient}</div>
      <div className="text-xs text-gray-500 mt-1">
        상태: {consultation.status === 'confirmed' ? '확정' : 
               consultation.status === 'pending' ? '대기' : '완료'}
      </div>
    </div>
  )
}

// 드롭 가능한 캘린더 셀 컴포넌트
const DroppableCalendarCell: React.FC<{
  date: Dayjs
  consultations: Consultation[]
  onMove: (consultation: Consultation, sourceDate: string, targetDate: string) => void
}> = ({ date, consultations, onMove }) => {
  const dateStr = date.format('YYYY-MM-DD')
  
  const [{ isOver, canDrop }, drop] = useDrop({
    accept: 'consultation',
    drop: (item: DragItem) => {
      if (item.sourceDate !== dateStr) {
        onMove(item.consultation, item.sourceDate, dateStr)
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop()
    })
  })

  const isToday = date.isSame(dayjs(), 'day')
  const hasUrgent = consultations.some(apt => apt.urgent)

  return (
    <div
      ref={drop}
      className={`
        min-h-[120px] p-2 rounded-lg transition-all duration-200
        ${isToday ? 'bg-blue-50 border-2 border-blue-300' : 'bg-white'}
        ${hasUrgent ? 'bg-red-50 border border-red-200' : ''}
        ${isOver && canDrop ? 'bg-green-50 border-2 border-green-400 border-dashed' : ''}
        ${canDrop ? 'border-dashed' : ''}
      `}
    >
      {isOver && canDrop && (
        <div className="text-center text-green-600 font-medium mb-2">
          📅 여기에 놓기
        </div>
      )}
      
      <div className="space-y-2">
        {consultations.map((consultation) => (
          <DraggableConsultationItem
            key={consultation.id}
            consultation={consultation}
            date={dateStr}
            onMove={onMove}
          />
        ))}
        
        {consultations.length === 0 && (
          <div className="text-center text-gray-400 py-8 border-2 border-dashed border-gray-200 rounded-lg">
            <div className="text-lg mb-1">📅</div>
            <div className="text-xs">상담 일정 없음</div>
            <div className="text-xs">드래그해서 추가</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function CalendarDragDemo() {
  const [consultationData, setConsultationData] = useState(initialConsultationData)
  const [dragHistory, setDragHistory] = useState<Array<{from: string, to: string, patient: string, time: string}>>([])

  // 상담 이동 핸들러
  const handleMove = useCallback((consultation: Consultation, sourceDate: string, targetDate: string) => {
    setConsultationData(prevData => {
      const newData = { ...prevData }
      
      // 소스에서 제거
      if (newData[sourceDate]) {
        newData[sourceDate] = newData[sourceDate].filter(c => c.id !== consultation.id)
        if (newData[sourceDate].length === 0) {
          delete newData[sourceDate]
        }
      }
      
      // 타겟에 추가
      if (!newData[targetDate]) {
        newData[targetDate] = []
      }
      newData[targetDate].push(consultation)
      
      return newData
    })

    // 히스토리 추가
    setDragHistory(prev => [...prev, {
      from: sourceDate,
      to: targetDate,
      patient: consultation.patient,
      time: consultation.time
    }].slice(-5)) // 최근 5개만 유지

    message.success(`${consultation.patient}님의 ${consultation.time} 상담을 ${targetDate}로 이동했습니다.`)
  }, [])

  // 상담 데이터 가져오기
  const getConsultationData = (date: Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD')
    return consultationData[dateStr] || []
  }

  // 셀 렌더링
  const cellRender = (current: Dayjs, info: any) => {
    if (info.type !== 'date') return info.originNode
    
    const consultations = getConsultationData(current)
    
    return (
      <DroppableCalendarCell 
        date={current}
        consultations={consultations}
        onMove={handleMove}
      />
    )
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <AppLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              🖱️ 드래그 앤 드롭 캘린더 데모
            </h1>
            <p className="text-gray-600">
              상담 일정을 드래그해서 다른 날짜로 이동할 수 있습니다
            </p>
          </div>

          {/* 사용법 안내 */}
          <Card title="📖 사용법" className="bg-gradient-to-r from-blue-50 to-purple-50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <div className="font-medium">드래그</div>
                  <div className="text-sm text-gray-600">상담 일정을 클릭하고 드래그</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">2</span>
                </div>
                <div>
                  <div className="font-medium">이동</div>
                  <div className="text-sm text-gray-600">원하는 날짜로 드래그</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                  <span className="text-purple-600 font-bold">3</span>
                </div>
                <div>
                  <div className="font-medium">드롭</div>
                  <div className="text-sm text-gray-600">드롭하면 일정 이동 완료</div>
                </div>
              </div>
            </div>
          </Card>

          <Row gutter={[16, 16]}>
            {/* 캘린더 */}
            <Col xs={24} lg={16}>
              <Card title="📅 드래그 앤 드롭 캘린더">
                <Calendar 
                  cellRender={cellRender}
                  className="drag-drop-calendar"
                />
              </Card>
            </Col>

            {/* 사이드바 */}
            <Col xs={24} lg={8}>
              {/* 최근 이동 내역 */}
              <Card title="📜 최근 이동 내역" className="mb-4">
                {dragHistory.length === 0 ? (
                  <div className="text-center text-gray-500 py-4">
                    아직 이동한 상담이 없습니다
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dragHistory.slice().reverse().map((history, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg text-sm">
                        <div className="font-medium text-blue-600">
                          {history.patient} ({history.time})
                        </div>
                        <div className="text-gray-600">
                          {history.from} → {history.to}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* 범례 */}
              <Card title="🎨 범례">
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">상담 유형</h4>
                    <div className="space-y-1">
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
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">드래그 상태</h4>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <DragOutlined className="text-gray-400" />
                        <span className="text-sm">드래그 핸들</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-2 bg-green-100 border-2 border-green-400 border-dashed rounded"></div>
                        <span className="text-sm">드롭 가능 영역</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                        <span className="text-sm">긴급 상담</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </div>

        <style jsx>{`
          .drag-drop-calendar .ant-picker-cell {
            padding: 4px !important;
          }
          
          .drag-drop-calendar .ant-picker-cell-inner {
            padding: 0 !important;
            height: auto !important;
            min-height: 140px;
          }
          
          .drag-drop-calendar .ant-picker-calendar-date {
            height: auto !important;
            padding: 0 !important;
          }
          
          .drag-drop-calendar .ant-picker-calendar-date-today {
            border: none !important;
          }
        `}</style>
      </AppLayout>
    </DndProvider>
  )
}