import { UserOutlined } from "@ant-design/icons";
import type { CalendarProps } from "antd";
import {
  Alert,
  Button as AntButton,
  Avatar,
  Calendar,
  Card,
  Col,
  Collapse,
  message,
  Row,
  Select,
  Space,
  Typography,
} from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";
import { useEffect, useState } from "react";
import { ConsultationService } from "../../../features/consultation/application/services/ConsultationService";
import type { Consultation } from "../../../features/consultation/domain/Consultation";
import { AppLayout } from "../../components/templates/AppLayout";

dayjs.extend(isBetween);

const { Title, Text } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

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

// 목업 상담 신청 데이터 (fallback용)
const mockConsultationApplications = [
  {
    id: "1",
    date: "2025-08-07",
    dayOfWeek: "월",
    isExpanded: false,
    selectedTimes: ["10:00", "10:30", "11:00"],
  },
  {
    id: "2",
    date: "2025-08-10",
    dayOfWeek: "목",
    isExpanded: true,
    selectedTimes: [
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
    ],
  },
  {
    id: "3",
    date: "2025-08-16",
    dayOfWeek: "수",
    isExpanded: false,
    selectedTimes: ["14:00", "14:30", "15:00"],
  },
];

// 목업 상담 일지 데이터 (fallback용)
const mockConsultationLogs = [
  {
    id: "1",
    date: "2025년 8월 7일 (월)",
    selectedTimes: ["09:30", "10:00", "10:30"],
  },
  {
    id: "2",
    date: "2025년 8월 7일 (월)",
    selectedTimes: ["09:30", "10:00", "10:30"],
  },
  {
    id: "3",
    date: "2025년 8월 7일 (월)",
    selectedTimes: ["09:30", "10:00", "10:30"],
  },
];

export default function ConsultationSchedules() {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [viewType, setViewType] = useState<string>("Month");
  const [consultationApplications, setConsultationApplications] = useState(
    mockConsultationApplications
  );
  const [consultationLogs, setConsultationLogs] =
    useState(mockConsultationLogs);
  const [expandedPanels, setExpandedPanels] = useState<string[]>(["2"]); // 8월 10일이 펼쳐진 상태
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

        // 실제 상담 데이터를 기반으로 상담 신청 데이터 생성
        const applications = data.map(
          (consultation: Consultation, index: number) => ({
            id: String(index + 1),
            date: dayjs(consultation.meetingTime).format("YYYY-MM-DD"),
            dayOfWeek: dayjs(consultation.meetingTime).format("ddd"),
            isExpanded: false,
            selectedTimes: [dayjs(consultation.meetingTime).format("HH:mm")],
          })
        );

        if (applications.length > 0) {
          setConsultationApplications(applications);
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

  // 달력 셀 렌더링 - 선택된 날짜 강조
  const dateCellRender = (value: Dayjs) => {
    const dateString = value.format("YYYY-MM-DD");
    const isSelected = consultationApplications.some(
      (app) => app.date === dateString
    );

    if (isSelected) {
      return (
        <div className="events">
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {value.date()}
          </div>
        </div>
      );
    }
    return null;
  };

  const cellRender: CalendarProps<Dayjs>["cellRender"] = (current, info) => {
    if (info.type === "date") return dateCellRender(current);
    return info.originNode;
  };

  // 시간 슬롯 토글
  const toggleTimeSlot = (applicationId: string, timeSlot: string) => {
    setConsultationApplications((prev) =>
      prev.map((app) => {
        if (app.id === applicationId) {
          const newSelectedTimes = app.selectedTimes.includes(timeSlot)
            ? app.selectedTimes.filter((t) => t !== timeSlot)
            : [...app.selectedTimes, timeSlot];

          return { ...app, selectedTimes: newSelectedTimes };
        }
        return app;
      })
    );
  };

  // 전체 선택/취소
  const toggleAllTimes = (applicationId: string, selectAll: boolean) => {
    setConsultationApplications((prev) =>
      prev.map((app) => {
        if (app.id === applicationId) {
          return {
            ...app,
            selectedTimes: selectAll ? [...timeSlots] : [],
          };
        }
        return app;
      })
    );
  };

  // 패널 확장/축소
  const handlePanelChange = (activeKeys: string[]) => {
    setExpandedPanels(activeKeys);
  };

  // 상담 일지 시간 슬롯 토글
  const toggleLogTimeSlot = (logId: string, timeSlot: string) => {
    setConsultationLogs((prev) =>
      prev.map((log) => {
        if (log.id === logId) {
          const newSelectedTimes = log.selectedTimes.includes(timeSlot)
            ? log.selectedTimes.filter((t) => t !== timeSlot)
            : [...log.selectedTimes, timeSlot];

          return { ...log, selectedTimes: newSelectedTimes };
        }
        return log;
      })
    );
  };

  // 상담 일지 전체 선택/취소
  const toggleLogAllTimes = (logId: string, selectAll: boolean) => {
    setConsultationLogs((prev) =>
      prev.map((log) => {
        if (log.id === logId) {
          return {
            ...log,
            selectedTimes: selectAll ? [...timeSlots] : [],
          };
        }
        return log;
      })
    );
  };

  // 저장하기
  const handleSave = () => {
    message.success("상담 일정이 저장되었습니다.");
  };

  // 임시저장
  const handleTempSave = () => {
    message.info("임시저장되었습니다.");
  };

  return (
    <AppLayout>
      <div
        style={{ padding: "24px", background: "#f5f5f5", minHeight: "100vh" }}
      >
        {/* 헤더 섹션 */}
        <div
          style={{
            marginBottom: "24px",
            background: "white",
            padding: "24px",
            borderRadius: "8px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Avatar
                size={48}
                style={{ backgroundColor: "#1890ff" }}
                icon={<UserOutlined />}
              />
              <div>
                <Title level={3} style={{ margin: 0, color: "#262626" }}>
                  김간호사님, 안녕하세요!
                </Title>
                <Text type="secondary" style={{ fontSize: "14px" }}>
                  상담 일정과 상담 일지를 확인할 수 있습니다.
                </Text>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <Text type="secondary" style={{ fontSize: "14px" }}>
                오늘 날짜 {dayjs().format("YYYY년 M월 D일 dddd")}
              </Text>
            </div>
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* 상담 달력 */}
          <Col xs={24} lg={16}>
            <Card
              title={
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: "16px", fontWeight: 600 }}>
                    상담 달력
                  </span>
                  <Space>
                    <Select
                      value={viewType}
                      onChange={setViewType}
                      style={{ width: 100 }}
                      size="small"
                    >
                      <Option value="Month">Month</Option>
                      <Option value="Year">Year</Option>
                    </Select>
                    <AntButton size="small" type="default">
                      일정 관리
                    </AntButton>
                  </Space>
                </div>
              }
              style={{
                borderRadius: "8px",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              }}
            >
              <Calendar
                cellRender={cellRender}
                fullscreen={true}
                value={selectedDate}
                onSelect={setSelectedDate}
                style={{ background: "white" }}
              />
            </Card>
          </Col>

          {/* 상담 신청 일자 */}
          <Col xs={24} lg={8}>
            <Card
              title={
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span style={{ fontSize: "16px", fontWeight: 600 }}>
                    상담 신청 일자
                  </span>
                  <Space size="small">
                    <AntButton size="small" type="text">
                      전체보기
                    </AntButton>
                    <AntButton size="small" type="text">
                      모두 접기
                    </AntButton>
                    <AntButton size="small" type="text">
                      모두 펼치기
                    </AntButton>
                  </Space>
                </div>
              }
              style={{
                borderRadius: "8px",
                boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
              }}
            >
              <Alert
                message="신청하신 일자의 상담이 매칭을 기다리고 있습니다. 매칭은 정해진 일자에 완료됩니다."
                type="info"
                showIcon
                style={{ marginBottom: "16px" }}
                closable
              />

              <Collapse
                activeKey={expandedPanels}
                onChange={handlePanelChange}
                ghost
                style={{ background: "transparent" }}
              >
                {consultationApplications.map((application) => (
                  <Panel
                    key={application.id}
                    header={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>
                          {dayjs(application.date).format("YYYY년 M월 D일")} (
                          {application.dayOfWeek})
                        </span>
                        <Space size="small">
                          <AntButton
                            size="small"
                            type="text"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleAllTimes(application.id, true);
                            }}
                          >
                            전체선택
                          </AntButton>
                          <AntButton
                            size="small"
                            type="text"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleAllTimes(application.id, false);
                            }}
                          >
                            전체취소
                          </AntButton>
                        </Space>
                      </div>
                    }
                    style={{
                      marginBottom: "8px",
                      border: "1px solid #f0f0f0",
                      borderRadius: "6px",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(6, 1fr)",
                        gap: "4px",
                        marginTop: "12px",
                      }}
                    >
                      {timeSlots.map((timeSlot) => {
                        const isSelected =
                          application.selectedTimes.includes(timeSlot);
                        return (
                          <AntButton
                            key={timeSlot}
                            size="small"
                            type={isSelected ? "primary" : "default"}
                            onClick={() =>
                              toggleTimeSlot(application.id, timeSlot)
                            }
                            style={{
                              fontSize: "12px",
                              height: "28px",
                              borderRadius: "4px",
                            }}
                          >
                            {timeSlot}
                          </AntButton>
                        );
                      })}
                    </div>
                  </Panel>
                ))}
              </Collapse>
            </Card>
          </Col>
        </Row>

        {/* 상담 일지 */}
        <Card
          title={
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: "16px", fontWeight: 600 }}>
                상담 일지
              </span>
              <Space size="small">
                <AntButton size="small" type="text">
                  전체취소
                </AntButton>
                <AntButton size="small" type="text">
                  전체선택
                </AntButton>
              </Space>
            </div>
          }
          style={{
            marginTop: "24px",
            borderRadius: "8px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {consultationLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  border: "1px solid #f0f0f0",
                  borderRadius: "8px",
                  padding: "16px",
                  background: "#fafafa",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                  }}
                >
                  <Text strong style={{ fontSize: "14px" }}>
                    {log.date}
                  </Text>
                  <Space size="small">
                    <AntButton
                      size="small"
                      type="text"
                      onClick={() => toggleLogAllTimes(log.id, true)}
                    >
                      전체선택
                    </AntButton>
                    <AntButton
                      size="small"
                      type="text"
                      onClick={() => toggleLogAllTimes(log.id, false)}
                    >
                      전체취소
                    </AntButton>
                  </Space>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(6, 1fr)",
                    gap: "4px",
                    marginBottom: "12px",
                  }}
                >
                  {timeSlots.map((timeSlot) => {
                    const isSelected = log.selectedTimes.includes(timeSlot);
                    return (
                      <AntButton
                        key={timeSlot}
                        size="small"
                        type={isSelected ? "primary" : "default"}
                        onClick={() => toggleLogTimeSlot(log.id, timeSlot)}
                        style={{
                          fontSize: "12px",
                          height: "28px",
                          borderRadius: "4px",
                        }}
                      >
                        {timeSlot}
                      </AntButton>
                    );
                  })}
                </div>

                <Text type="secondary" style={{ fontSize: "13px" }}>
                  선택 시간: {log.selectedTimes.join(", ")}
                </Text>
              </div>
            ))}
          </div>
        </Card>

        {/* 하단 버튼 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "24px",
            padding: "16px",
            background: "white",
            borderRadius: "8px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
          }}
        >
          <AntButton size="large" onClick={handleTempSave}>
            임시저장
          </AntButton>
          <AntButton type="primary" size="large" onClick={handleSave}>
            저장하기
          </AntButton>
        </div>
      </div>
    </AppLayout>
  );
}
