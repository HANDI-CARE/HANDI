import { DeleteOutlined, EditOutlined, UserOutlined } from "@ant-design/icons";
import type { CalendarProps } from "antd";
import {
  Alert,
  Button as AntButton,
  Avatar,
  Calendar,
  Card,
  Col,
  Collapse,
  DatePicker,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  TimePicker,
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

// 목업 상담 일정 데이터 (fallback용)
const mockConsultationSchedules = [
  {
    id: "1",
    date: "2025-08-07",
    dayOfWeek: "월",
    patientName: "김현자",
    guardianName: "김아들",
    time: "10:00",
    type: "생활 상담",
    status: "예약 완료",
    notes: "정기 상담",
  },
  {
    id: "2",
    date: "2025-08-10",
    dayOfWeek: "목",
    patientName: "박미자",
    guardianName: "박딸",
    time: "14:30",
    type: "의료 상담",
    status: "대기 중",
    notes: "복약 상담",
  },
  {
    id: "3",
    date: "2025-08-16",
    dayOfWeek: "수",
    patientName: "이순자",
    guardianName: "이아들",
    time: "11:00",
    type: "생활 상담",
    status: "예약 완료",
    notes: "건강 상태 점검",
  },
];

// 목업 상담 일지 데이터 (fallback용)
const mockConsultationLogs = [
  {
    id: "1",
    date: "2025년 8월 7일 (월)",
    patientName: "김현자",
    selectedTimes: ["09:30", "10:00", "10:30"],
    status: "상담 완료",
  },
  {
    id: "2",
    date: "2025년 8월 7일 (월)",
    patientName: "박미자",
    selectedTimes: ["09:30", "10:00", "10:30"],
    status: "상담 대기",
  },
  {
    id: "3",
    date: "2025년 8월 7일 (월)",
    patientName: "이순자",
    selectedTimes: ["09:30", "10:00", "10:30"],
    status: "상담 완료",
  },
];

export default function ConsultationScheduleManagement() {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [viewType, setViewType] = useState<string>("Month");
  const [consultationSchedules, setConsultationSchedules] = useState(
    mockConsultationSchedules
  );
  const [consultationLogs, setConsultationLogs] =
    useState(mockConsultationLogs);
  const [expandedPanels, setExpandedPanels] = useState<string[]>(["1"]);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<any>(null);
  const [form] = Form.useForm();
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
        const schedules = data.map(
          (consultation: Consultation, index: number) => ({
            id: String(index + 1),
            date: dayjs(consultation.meetingTime).format("YYYY-MM-DD"),
            dayOfWeek: dayjs(consultation.meetingTime).format("ddd"),
            patientName: consultation.patientName,
            guardianName: consultation.guardianName,
            time: dayjs(consultation.meetingTime).format("HH:mm"),
            type: "생활 상담",
            status: "예약 완료",
            notes: consultation.title,
          })
        );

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

  // 달력 셀 렌더링 - 상담 일정 표시
  const dateCellRender = (value: Dayjs) => {
    const dateString = value.format("YYYY-MM-DD");
    const daySchedules = consultationSchedules.filter(
      (schedule) => schedule.date === dateString
    );

    if (daySchedules.length === 0) return null;

    return (
      <div className="events">
        {daySchedules.map((schedule, index) => (
          <div key={index} className="text-xs mb-1">
            <div className="text-blue-600 font-medium">
              {schedule.patientName}, {schedule.time}
            </div>
            <div className="text-gray-500">{schedule.type}</div>
          </div>
        ))}
      </div>
    );
  };

  const cellRender: CalendarProps<Dayjs>["cellRender"] = (current, info) => {
    if (info.type === "date") return dateCellRender(current);
    return info.originNode;
  };

  // 상담 일정 수정
  const handleEditSchedule = (schedule: any) => {
    setEditingSchedule(schedule);
    form.setFieldsValue({
      patientName: schedule.patientName,
      guardianName: schedule.guardianName,
      date: dayjs(schedule.date),
      time: dayjs(schedule.time, "HH:mm"),
      type: schedule.type,
      notes: schedule.notes,
    });
    setIsEditModalVisible(true);
  };

  // 상담 일정 삭제
  const handleDeleteSchedule = (scheduleId: string) => {
    Modal.confirm({
      title: "상담 일정 삭제",
      content: "정말로 이 상담 일정을 삭제하시겠습니까?",
      okText: "삭제",
      cancelText: "취소",
      onOk: () => {
        setConsultationSchedules((prev) =>
          prev.filter((s) => s.id !== scheduleId)
        );
        message.success("상담 일정이 삭제되었습니다.");
      },
    });
  };

  // 상담 일정 저장
  const handleSaveSchedule = () => {
    form.validateFields().then((values) => {
      const updatedSchedule = {
        ...editingSchedule,
        patientName: values.patientName,
        guardianName: values.guardianName,
        date: values.date.format("YYYY-MM-DD"),
        time: values.time.format("HH:mm"),
        type: values.type,
        notes: values.notes,
      };

      setConsultationSchedules((prev) =>
        prev.map((s) => (s.id === editingSchedule.id ? updatedSchedule : s))
      );

      setIsEditModalVisible(false);
      setEditingSchedule(null);
      form.resetFields();
      message.success("상담 일정이 수정되었습니다.");
    });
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

  // 패널 확장/축소
  const handlePanelChange = (activeKeys: string[]) => {
    setExpandedPanels(activeKeys);
  };

  // 저장하기
  const handleSave = () => {
    message.success("상담 일정이 저장되었습니다.");
  };

  // 임시저장
  const handleTempSave = () => {
    message.info("임시저장되었습니다.");
  };

  // 상태별 색상 매핑
  const getStatusColor = (status: string) => {
    switch (status) {
      case "예약 완료":
        return "green";
      case "대기 중":
        return "orange";
      case "상담 완료":
        return "blue";
      case "상담 대기":
        return "orange";
      case "상담 예약":
        return "green";
      default:
        return "default";
    }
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
                  보호자님, 안녕하세요!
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

          {/* 상담 일정 목록 */}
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
                    상담 일정 목록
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
                message="등록된 상담 일정을 관리할 수 있습니다. 수정 및 삭제가 가능합니다."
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
                {consultationSchedules.map((schedule) => (
                  <Panel
                    key={schedule.id}
                    header={
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          width: "100%",
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 500 }}>
                            {dayjs(schedule.date).format("YYYY년 M월 D일")} (
                            {schedule.dayOfWeek})
                          </span>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#666",
                              marginTop: "2px",
                            }}
                          >
                            {schedule.patientName} 어르신 - {schedule.time}
                          </div>
                        </div>
                        <Space size="small">
                          <AntButton
                            size="small"
                            type="text"
                            icon={<EditOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditSchedule(schedule);
                            }}
                          >
                            예약수정
                          </AntButton>
                          <AntButton
                            size="small"
                            type="text"
                            danger
                            icon={<DeleteOutlined />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSchedule(schedule.id);
                            }}
                          >
                            예약취소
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
                    <div style={{ padding: "12px 0" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "8px",
                        }}
                      >
                        <Text strong>환자명:</Text>
                        <Text>{schedule.patientName}</Text>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "8px",
                        }}
                      >
                        <Text strong>보호자:</Text>
                        <Text>{schedule.guardianName}</Text>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "8px",
                        }}
                      >
                        <Text strong>상담 유형:</Text>
                        <Tag
                          color={schedule.type === "의료 상담" ? "red" : "blue"}
                        >
                          {schedule.type}
                        </Tag>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "8px",
                        }}
                      >
                        <Text strong>상태:</Text>
                        <Tag color={getStatusColor(schedule.status)}>
                          {schedule.status}
                        </Tag>
                      </div>
                      {schedule.notes && (
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                          }}
                        >
                          <Text strong>메모:</Text>
                          <Text type="secondary">{schedule.notes}</Text>
                        </div>
                      )}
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
                  <div>
                    <Text strong style={{ fontSize: "14px" }}>
                      {log.date}
                    </Text>
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#666",
                        marginTop: "2px",
                      }}
                    >
                      {log.patientName} 어르신
                    </div>
                  </div>
                  <Space size="small">
                    <Tag color={getStatusColor(log.status)}>{log.status}</Tag>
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

        {/* 상담 일정 수정 모달 */}
        <Modal
          title="상담 일정 수정"
          open={isEditModalVisible}
          onOk={handleSaveSchedule}
          onCancel={() => {
            setIsEditModalVisible(false);
            setEditingSchedule(null);
            form.resetFields();
          }}
          okText="저장"
          cancelText="취소"
          width={600}
        >
          <Form form={form} layout="vertical" style={{ marginTop: "16px" }}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="patientName"
                  label="환자명"
                  rules={[{ required: true, message: "환자명을 입력해주세요" }]}
                >
                  <Input placeholder="환자명" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="guardianName"
                  label="보호자명"
                  rules={[
                    { required: true, message: "보호자명을 입력해주세요" },
                  ]}
                >
                  <Input placeholder="보호자명" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="date"
                  label="상담 날짜"
                  rules={[
                    { required: true, message: "상담 날짜를 선택해주세요" },
                  ]}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="time"
                  label="상담 시간"
                  rules={[
                    { required: true, message: "상담 시간을 선택해주세요" },
                  ]}
                >
                  <TimePicker format="HH:mm" style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="type"
                  label="상담 유형"
                  rules={[
                    { required: true, message: "상담 유형을 선택해주세요" },
                  ]}
                >
                  <Select placeholder="상담 유형 선택">
                    <Option value="생활 상담">생활 상담</Option>
                    <Option value="의료 상담">의료 상담</Option>
                    <Option value="복약 상담">복약 상담</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="notes" label="메모">
                  <Input placeholder="메모를 입력해주세요" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      </div>
    </AppLayout>
  );
}
