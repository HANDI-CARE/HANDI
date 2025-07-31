import { Calendar as AntCalendar } from 'antd'
import type { CalendarProps } from 'antd'
import type { Dayjs } from 'dayjs'

interface CustomCalendarProps extends CalendarProps<Dayjs> {
  value?: Dayjs
  onSelect?: (date: Dayjs) => void
  className?: string
  headerRender?: CalendarProps<Dayjs>['headerRender']
  dateCellRender?: CalendarProps<Dayjs>['dateCellRender']
}

export default function Calendar({ 
  value,
  onSelect,
  className = '',
  headerRender,
  dateCellRender,
  ...props 
}: CustomCalendarProps) {
  return (
    <AntCalendar
      value={value}
      onSelect={onSelect}
      className={className}
      headerRender={headerRender}
      dateCellRender={dateCellRender}
      {...props}
    />
  )
} 