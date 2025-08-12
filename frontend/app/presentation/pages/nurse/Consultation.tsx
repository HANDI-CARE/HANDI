import { CalendarOutlined, ClockCircleOutlined, UserOutlined, FileTextOutlined } from "@ant-design/icons";
import type { CalendarProps } from "antd";
import {
  Button as AntButton,
  Calendar,
  message,
  Table,
  Tag,
  Typography,
  Card,
  Row,
  Col,
  Badge,
  List,
  Avatar,
  Space,
  Select,
  Divider,
  notification,
} from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import { useState, useEffect } from "react";

dayjs.extend(isBetween);
import type { ConsultationSchedule } from "../../../features/patient/domain/Patient";
import { AppLayout } from "../../components/templates/AppLayout";
import { ConsultationService } from "../../../features/consultation/application/services/ConsultationService";
import type { Consultation } from "../../../features/consultation/domain/Consultation";

const { Title, Text } = Typography;
const { Option } = Select;

// 목업 상담 일정 데이터 (fallback용)
const mockConsultationSchedules = [
  {
    id: "1",
    date: "2025-08-11",
    time: "10:30",
    patientName: "박현자",
    guardianName: "박아들",
    type: "생활 상담",
    status: "상담 완료",
    hospital: null,
  },
  {
    id: "2",
    date: "2025-08-11",
    time: "10:30",
    patientName: "박현자",
    guardianName: "박아들",
    type: "생활 상담",
    status: "상담 대기",
    hospital: null,
  },
  {
    id: "3",
    date: "2025-08-11",
    time: "10:30",
    patientName: "박현자",
    guardianName: "박아들",
    type: "생활 상담",
    status: "상담 예약",
    hospital: null,
  },
  {
    id: "4",
    date: "2025-08-11",
    time: "10:30",
    patientName: "박현자",
    guardianName: "박아들",
    type: "생활 상담",
    status: "상담 취소",
    hospital: null,
  },
  {
    id: "5",
    date: "2025-08-11",
    time: "10:30",
    patientName: "박현자",
    guardianName: "박아들",
    type: "의료 상담",
    status: "의료 상담",
    hospital: "ㅇㅇㅇ병원",
  },
];

// 목업 상담 일지 데이터 (fallback용)
const mockConsultationLogs = [
  {
    id: "1",
    date: "2025-08-11 12:00",
    type: "생활 상담",
    content: [
      "최근 기력이 없으심",
      "수박을 먹고 싶다고 하심",
      "가족들이 보고 싶다고 하심",
      "낙상에 주의",
    ],
  },
  {
    id: "2",
    date: "2025-08-10 15:30",
    type: "의료 상담",
    content: [
      "혈압이 높으심",
      "약 복용을 잊으시는 경우가 있음",
      "정기 검진 필요",
      "식이 조절 권고",
    ],
  },
  {
    id: "3",
    date: "2025-08-09 09:15",
    type: "생활 상담",
    content: [
      "잠을 잘 못 주무심",
      "밤에 자주 깨심",
      "낮잠을 많이 주무심",
      "수면 패턴 조정 필요",
    ],
  },
];

export default function Consultation() {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [viewType, setViewType] = useState<string>("Month");
  const [consultationSchedules, setConsultationSchedules] = useState(mockConsultationSchedules);
  const [consultationLogs, setConsultationLogs] = useState(mockConsultationLogs);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(false);

  // 상담 데이터 로드
  useEffect(() => {
    const loadConsultations = async () => {
      setLoading(true);
      try {
        const consultationService = ConsultationService.getInstance();
        const data = await consultationService.getConsultations();
        setConsultations(data);
        
        // 실제 상담 데이터를 기반으로 상담 일정 데이터 생성
        const schedules = data.map((consultation, index) => ({
          id: String(index + 1),
          date: dayjs(consultation.meetingTime).format("YYYY-MM-DD"),
          time: dayjs(consultation.meetingTime).format("HH:mm"),
          patientName: consultation.patientName,
          guardianName: consultation.guardianName,
          type: "생활 상담",
          status: "상담 예약",
          hospital: null,
        }));
        
        if (schedules.length > 0) {
          setConsultationSchedules(schedules);
        }
      } catch (error) {
        console.error("Failed to load consultations:", error);
        message.error("상담 데이터를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    loadConsultations();
  }, []);

  // 상담 일지 생성 시뮬레이션
  useEffect(() => {
    if (loading) {
      const timer = setTimeout(() => {
        setLoading(false);
        notification.success({
          message: "상담 일지 생성 완료",
          description: "상담 일지 생성이 완료되었습니다. 상담 일지 목록에서 확인할 수 있습니다.",
        });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [loading]);

  // 상태별 색상 매핑
  const getStatusColor = (status: string) => {
    switch (status) {
      case "상담 완료":
        return "blue";
      case "상담 대기":
        return "green";
      case "상담 예약":
        return "orange";
      case "상담 취소":
        return "red";
      case "의료 상담":
        return "purple";
      default:
        return "default";
    }
  };

  // 달력 셀 렌더링
  const dateCellRender = (value: Dayjs) => {
    const dateString = value.format("YYYY-MM-DD");
    const dayConsultations = consultations.filter(
      (c) => dayjs(c.meetingTime).format("YYYY-MM-DD") === dateString
    );

    if (dayConsultations.length === 0) return null;

    return (
      <div className="events">
        {dayConsultations.map((consultation, index) => (
          <div key={index} className="text-xs mb-1">
                          <div className="text-blue-600">
                {consultation.patientName}, {dayjs(consultation.meetingTime).format("HH:mm")}
              </div>
          </div>
        ))}
      </div>
    );
  };

  const cellRender: CalendarProps<Dayjs>["cellRender"] = (current, info) => {
    if (info.type === "date") return dateCellRender(current);
    return info.originNode;
  };

  // 상담 일정 리스트 필터링
  const filteredSchedules = consultationSchedules.filter((schedule) => {
    const scheduleDate = dayjs(schedule.date);
    const weekStart = dayjs().startOf('week');
    const weekEnd = dayjs().endOf('week');
    return scheduleDate.isBetween(weekStart, weekEnd, null, '[]');
  });

  // 상담 일정 리스트 아이템 렌더링
  const scheduleListItems = filteredSchedules.map((schedule) => ({
    key: schedule.id,
    title: (
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge color={getStatusColor(schedule.status)} />
          <span className="font-medium">
            {schedule.date} {schedule.time}
          </span>
        </div>
        <AntButton
          type="text"
          size="small"
          className="text-gray-400 hover:text-gray-600"
        >
          ✕
        </AntButton>
      </div>
    ),
    description: (
      <div className="text-sm text-gray-600">
        {schedule.patientName} 어르신, {schedule.guardianName} 보호자
        {schedule.hospital && `, ${schedule.hospital}`}
        {schedule.type && `, ${schedule.type}`}
      </div>
    ),
  }));

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 상단 알림 배너 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <Text className="text-blue-800">
            상담 일정 리스트는 최대 50개까지 표시됩니다. 전체보기로 전체 상담 일정을 확인할 수 있습니다.
          </Text>
        </div>

        {/* 헤더 섹션 */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Text className="text-gray-500">원격 상담 / 상담 대시보드</Text>
            </div>
            <Title level={2} className="mb-1">
              김간호사님, 안녕하세요!
            </Title>
            <Text className="text-gray-600">
              상담 일정과 상담 일지를 확인할 수 있습니다.
            </Text>
          </div>
          <div className="text-right">
            <Text className="text-gray-500">
              오늘 날짜 {dayjs().format("YYYY년 M월 D일 dddd")}
            </Text>
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* 상담 달력 */}
          <Col xs={24} lg={16}>
            <Card
              title={
                <div className="flex items-center justify-between">
                  <span>상담 달력</span>
                  <div className="flex items-center gap-2">
                    <Select
                      value={viewType}
                      onChange={setViewType}
                      style={{ width: 120 }}
                    >
                      <Option value="Month">월별 보기</Option>
                      <Option value="Year">년도 보기</Option>
                    </Select>
                    <AntButton type="primary" size="small">
                      상담 신청
                    </AntButton>
                    <AntButton size="small">
                      일정 관리
                    </AntButton>
                  </div>
                </div>
              }
            >
              <Calendar
                cellRender={cellRender}
                fullscreen={true}
                value={selectedDate}
                onSelect={setSelectedDate}
              />
            </Card>
          </Col>

          {/* 상담 일정 리스트 */}
          <Col xs={24} lg={8}>
            <Card
              title={
                <div className="flex items-center justify-between">
                  <span>상담 일정 리스트</span>
                  <Select
                    value={viewType}
                    onChange={setViewType}
                    style={{ width: 80 }}
                  >
                    <Option value="주간">주간</Option>
                    <Option value="월간">월간</Option>
                    <Option value="전체">전체</Option>
                  </Select>
                </div>
              }
            >
              <List
                dataSource={scheduleListItems}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      title={item.title}
                      description={item.description}
                    />
                  </List.Item>
                )}
                locale={{ emptyText: "상담 일정이 없습니다." }}
              />
            </Card>
          </Col>
        </Row>

        {/* 상담 일지 */}
        <Card
          title={
            <div className="flex items-center justify-between">
              <span>상담 일지</span>
              <AntButton type="primary" size="small">
                전체보기
              </AntButton>
            </div>
          }
        >
          {/* 상담 일지 생성 알림 */}
          {loading && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <Text className="text-yellow-800">
                상담 일지를 생성 중입니다. 최대 3분이 소요됩니다. 잠시만 기다려주세요.
              </Text>
            </div>
          )}

          <Row gutter={[16, 16]}>
            {consultationLogs.map((log) => (
              <Col xs={24} sm={12} md={8} key={log.id}>
                <Card
                  size="small"
                  title={
                    <div className="flex items-center gap-2">
                      <FileTextOutlined className="text-blue-600" />
                      <span className="text-sm">{log.type}</span>
                    </div>
                  }
                  extra={<Text className="text-xs text-gray-500">{log.date}</Text>}
                >
                  <div className="space-y-1">
                    {log.content.map((item, index) => (
                      <div key={index} className="text-xs text-gray-700">
                        • {item}
                      </div>
                    ))}
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </Card>

        {/* 펼치기 버튼 */}
        <div className="text-center">
          <AntButton type="text" size="large">
            펼치기
          </AntButton>
        </div>
      </div>
    </AppLayout>
  );
}
