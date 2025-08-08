import { CalendarOutlined, ClockCircleOutlined } from "@ant-design/icons";
import type { CalendarProps } from "antd";
import {
  Button as AntButton,
  Calendar,
  message,
  Table,
  Tag,
  Typography,
} from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useState } from "react";
import type { ConsultationSchedule } from "../../../features/patient/domain/Patient";
import { Card } from "../../components/atoms";
import { AppLayout } from "../../components/templates/AppLayout";

const { Title, Text } = Typography;

// 목업 스케줄 데이터
const mockSchedules: ConsultationSchedule[] = [
  {
    id: "1",
    nurseId: "nurse-user-1",
    date: new Date(),
    timeSlot: "09:00-09:30",
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    nurseId: "nurse-user-1",
    date: new Date(),
    timeSlot: "10:00-10:30",
    isAvailable: false,
    patientId: "1",
    notes: "김환자 정기 상담",
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    nurseId: "nurse-user-1",
    date: new Date(),
    timeSlot: "14:00-14:30",
    isAvailable: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// 9:00부터 17:30까지 30분 단위로 시간 슬롯 생성
const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
];

export default function Consultation() {
  const [selectedDates, setSelectedDates] = useState<Dayjs[]>([dayjs()]);
  const [schedules, setSchedules] =
    useState<ConsultationSchedule[]>(mockSchedules);
  const [selectedTimeSlotsPerDate, setSelectedTimeSlotsPerDate] = useState<{
    [key: string]: string[];
  }>({ [dayjs().format("YYYY-MM-DD")]: [] });

  // 한글 요일 변환 함수
  const getKoreanDayOfWeek = (date: Dayjs): string => {
    const dayOfWeek = date.day();
    const koreanDays = ["일", "월", "화", "수", "목", "금", "토"];
    return koreanDays[dayOfWeek];
  };

  const handleDateSelect = (date: Dayjs) => {
    const dateString = date.format("YYYY-MM-DD");

    if (selectedDates.some((d) => d.format("YYYY-MM-DD") === dateString)) {
      // 이미 선택된 날짜면 제거
      setSelectedDates((prev) =>
        prev.filter((d) => d.format("YYYY-MM-DD") !== dateString),
      );
      setSelectedTimeSlotsPerDate((prev) => {
        const newSlots = { ...prev };
        delete newSlots[dateString];
        return newSlots;
      });
    } else {
      // 새로운 날짜 추가
      if (selectedDates.length >= 30) {
        message.warning("일자는 한 번에 30개까지만 선택 가능합니다");
        return;
      }

      setSelectedDates((prev) => [...prev, date]);

      // 선택된 날짜의 기존 스케줄을 selectedTimeSlotsPerDate에 반영
      const existingSchedules = schedules.filter(
        (s) =>
          dayjs(s.date).format("YYYY-MM-DD") === dateString && s.isAvailable,
      );
      setSelectedTimeSlotsPerDate((prev) => ({
        ...prev,
        [dateString]: existingSchedules.map((s) => s.timeSlot),
      }));
    }
  };

  const toggleTimeSlot = (dateString: string, timeSlot: string) => {
    setSelectedTimeSlotsPerDate((prev) => {
      const currentSlots = prev[dateString] || [];
      if (currentSlots.includes(timeSlot)) {
        return {
          ...prev,
          [dateString]: currentSlots.filter((t) => t !== timeSlot),
        };
      } else {
        return {
          ...prev,
          [dateString]: [...currentSlots, timeSlot],
        };
      }
    });
  };

  const saveSchedule = () => {
    // 기존 스케줄에서 선택된 날짜들의 것들을 제거
    const selectedDateStrings = selectedDates.map((d) =>
      d.format("YYYY-MM-DD"),
    );
    const filteredSchedules = schedules.filter(
      (s) =>
        !selectedDateStrings.includes(dayjs(s.date).format("YYYY-MM-DD")) ||
        !s.isAvailable,
    );

    // 새로운 스케줄들 추가
    const newSchedules: ConsultationSchedule[] = [];
    selectedDates.forEach((date) => {
      const dateString = date.format("YYYY-MM-DD");
      const timeSlots = selectedTimeSlotsPerDate[dateString] || [];

      timeSlots.forEach((timeSlot) => {
        newSchedules.push({
          id: Date.now().toString() + Math.random(),
          nurseId: "nurse-user-1",
          date: date.toDate(),
          timeSlot,
          isAvailable: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      });
    });

    setSchedules([...filteredSchedules, ...newSchedules]);
    message.success("상담 일정이 저장되었습니다.");
  };

  const getScheduleForDate = (date: Dayjs) => {
    const dateString = date.format("YYYY-MM-DD");
    return schedules.filter(
      (s) => dayjs(s.date).format("YYYY-MM-DD") === dateString,
    );
  };

  // 선택된 날짜들에 대한 예약된 시간들 (환자가 예약한 시간)
  const getBookedTimeSlotsForDate = (date: Dayjs) => {
    const dateSchedules = getScheduleForDate(date);
    return dateSchedules
      .filter((s) => !s.isAvailable && s.patientId)
      .map((s) => s.timeSlot);
  };

  const dateCellRender = (value: Dayjs) => {
    const daySchedules = getScheduleForDate(value);
    if (daySchedules.length === 0) return null;

    const availableSchedules = daySchedules.filter((s) => s.isAvailable);
    const bookedSchedules = daySchedules.filter(
      (s) => !s.isAvailable && s.patientId,
    );

    return (
      <div className="events">
        {availableSchedules.length > 0 && (
          <div className="text-xs mb-1">
            <Tag color="green" className="text-xs">
              상담가능 {availableSchedules.length}개
            </Tag>
          </div>
        )}
        {bookedSchedules.length > 0 && (
          <div className="text-xs">
            <Tag color="blue" className="text-xs">
              예약 {bookedSchedules.length}개
            </Tag>
          </div>
        )}
      </div>
    );
  };

  const cellRender: CalendarProps<Dayjs>["cellRender"] = (current, info) => {
    if (info.type === "date") return dateCellRender(current);
    return info.originNode;
  };

  const upcomingAppointments = schedules
    .filter((s) => !s.isAvailable && s.patientId)
    .map((s) => ({
      key: s.id,
      date: dayjs(s.date).format("MM/DD"),
      time: s.timeSlot,
      patient: s.notes?.replace(" 정기 상담", "") || "환자",
      status: "예정",
      notes: s.notes,
    }));

  const appointmentColumns = [
    {
      title: "날짜",
      dataIndex: "date",
      key: "date",
    },
    {
      title: "시간",
      dataIndex: "time",
      key: "time",
    },
    {
      title: "환자",
      dataIndex: "patient",
      key: "patient",
    },
    {
      title: "상태",
      dataIndex: "status",
      key: "status",
      render: (status: string) => <Tag color="processing">{status}</Tag>,
    },
    {
      title: "메모",
      dataIndex: "notes",
      key: "notes",
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">상담 관리</h1>
            <p className="text-gray-600 mt-1">
              상담 가능한 시간을 설정하고 예약을 관리하세요
            </p>
          </div>
        </div>

        {/* 날짜 선택 섹션 */}
        <Card
          title={
            <div className="flex items-center gap-2">
              <CalendarOutlined className="text-cyan-600" />
              <span>상담 일자 선택</span>
            </div>
          }
        >
          {/* 캘린더 표시 */}
          <div className="space-y-4">
            <Calendar
              cellRender={cellRender}
              onSelect={handleDateSelect}
              fullscreen={true}
            />
          </div>
        </Card>

        {/* 시간 선택 섹션 */}
        <Card
          title={
            <div className="flex items-center gap-2">
              <ClockCircleOutlined className="text-cyan-600" />
              <span>상담 시간 선택</span>
            </div>
          }
        >
          {/* 다중 선택된 날짜 */}
          {selectedDates.length > 0 && (
            <div className="flex flex-wrap gap-2 p-3 bg-cyan-50 rounded-lg">
              {selectedDates.map((date) => (
                <AntButton
                  key={date.format("YYYY-MM-DD")}
                  type="primary"
                  size="small"
                  onClick={() => handleDateSelect(date)}
                  className="bg-cyan-600 hover:bg-cyan-700"
                >
                  {date.format("M/D")} ✕
                </AntButton>
              ))}
            </div>
          )}
          <div className="space-y-6">
            {selectedDates.length === 0 ? (
              <div className="text-center py-8">
                <Text type="secondary">먼저 날짜를 선택해주세요</Text>
              </div>
            ) : (
              selectedDates.map((date) => {
                const dateString = date.format("YYYY-MM-DD");
                const selectedTimeSlots =
                  selectedTimeSlotsPerDate[dateString] || [];
                const bookedTimeSlots = getBookedTimeSlotsForDate(date);

                return (
                  <div key={dateString} className="rounded-lg p-2">
                    <div className="flex items-center gap-2 mb-3">
                      <Text strong>
                        {date.format("YYYY. M. D.")} {getKoreanDayOfWeek(date)}
                      </Text>
                    </div>

                    {/* 시간 슬롯 버튼들 */}
                    <div className="grid grid-cols-20 gap-1">
                      {timeSlots.map((timeSlot) => {
                        const isSelected = selectedTimeSlots.includes(timeSlot);
                        const isBooked = bookedTimeSlots.includes(timeSlot);

                        return (
                          <AntButton
                            key={timeSlot}
                            color={isSelected ? "cyan" : "default"}
                            variant={isSelected ? "filled" : "outlined"}
                            disabled={isBooked}
                            size="small"
                            onClick={() => toggleTimeSlot(dateString, timeSlot)}
                            className={`text-xs px-1 ${
                              isBooked ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                          >
                            {timeSlot}
                          </AntButton>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}

            {/* 저장 버튼 */}
            {selectedDates.length > 0 && (
              <div className="flex justify-center mt-6">
                <AntButton
                  type="primary"
                  size="large"
                  onClick={saveSchedule}
                  className="bg-cyan-600 hover:bg-cyan-700"
                >
                  일정 등록하기
                </AntButton>
              </div>
            )}
          </div>
        </Card>

        {/* 예정된 상담 목록 */}
        <Card title="예정된 상담 목록">
          <Table
            columns={appointmentColumns}
            dataSource={upcomingAppointments}
            pagination={false}
            locale={{ emptyText: "예정된 상담이 없습니다." }}
          />
        </Card>
      </div>
    </AppLayout>
  );
}
