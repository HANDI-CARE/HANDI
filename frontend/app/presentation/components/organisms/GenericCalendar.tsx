import { Calendar, Select } from '../atoms'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import CalendarItem from '../molecules/CalendarItem'

interface GenericCalendarProps {
  items: Array<{
    id: string
    patientName: string
    dateTime: string
    status: '위험' | '주의' | '양호'
    [key: string]: any
  }>
  selectedDate: Dayjs
  onDateSelect: (date: Dayjs) => void
  className?: string
}

export default function GenericCalendar({ 
  items, 
  selectedDate, 
  onDateSelect, 
  className = "generic-calendar" 
}: GenericCalendarProps) {
  // 년도 옵션 생성 (2010년부터 현재 년도까지)
  const currentYear = dayjs().year()
  const yearOptions = Array.from({ length: currentYear - 2009 }, (_, i) => 2010 + i)

  // 월 옵션 생성
  const monthOptions = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <Calendar
      value={selectedDate}
      onSelect={onDateSelect}
      className={className}
      headerRender={({ value, onChange }) => {
        const start = 0
        const current = value.month()
        const months = [...Array(12)].map((_, index) => {
          const month = (index + start) % 12
          return {
            label: `${month + 1}월`,
            value: month,
          }
        })

        return (
          <div className="p-4 bg-gray-50">
            {/* Main header with arrows and year/month text */}
            <div className="flex items-center justify-between mb-2">
              <button
                className="p-1 hover:bg-gray-200 rounded"
                onClick={() => {
                  const newValue = value.clone().subtract(1, 'month')
                  onChange?.(newValue)
                  onDateSelect(newValue)
                }}
              >
                &lt;
              </button>
              
              <span className="text-lg font-semibold">
                {value.format('YYYY년 MM월')}
              </span>
              
              <button
                className="p-1 hover:bg-gray-200 rounded"
                onClick={() => {
                  const newValue = value.clone().add(1, 'month')
                  onChange?.(newValue)
                  onDateSelect(newValue)
                }}
              >
                &gt;
              </button>
            </div>
            
            {/* Dropdown selects on separate line */}
            <div className="flex justify-end">
              <div className="flex items-center gap-2">
                <Select
                  value={value.year()}
                  onChange={(year) => {
                    const newValue = value.year(year)
                    onChange?.(newValue)
                    onDateSelect(newValue)
                  }}
                  options={yearOptions.map(year => ({ label: year.toString(), value: year }))}
                  className="w-20"
                />
                <Select
                  value={value.month() + 1}
                  onChange={(month) => {
                    const newValue = value.month(month - 1)
                    onChange?.(newValue)
                    onDateSelect(newValue)
                  }}
                  options={monthOptions.map(month => ({ 
                    label: `${month}월`, 
                    value: month 
                  }))}
                  className="w-16"
                />
              </div>
            </div>
          </div>
        )
      }}
      dateCellRender={(date) => {
        const dateStr = date.format('YYYY-MM-DD')
        const dayItems = items?.filter(item =>
          dayjs(item.dateTime).format('YYYY-MM-DD') === dateStr
        ) || []

        const isSelected = selectedDate.format('YYYY-MM-DD') === dateStr

        if (dayItems.length > 0) {
          return (
            <div className="space-y-1">
              {dayItems.slice(0, 3).map((item, index) => (
                <CalendarItem
                  key={index}
                  item={item}
                  isSelected={isSelected}
                />
              ))}
              {dayItems.length > 3 && (
                <div className="text-xs text-center text-gray-500">
                  +{dayItems.length - 3}명 더
                </div>
              )}
            </div>
          )
        }
        return null
      }}
    />
  )
} 