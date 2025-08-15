import { DeleteOutlined, PlusOutlined, UserOutlined } from "@ant-design/icons";
import {
  Button as AntButton,
  Avatar,
  Card,
  Col,
  Collapse,
  DatePicker,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  TimePicker,
  Typography,
  message,
} from "antd";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useAllSchedules } from "../../../features/hospital/application/hooks/useHospitals";
import type { AllSchedules } from "../../../features/hospital/domain/Hospital";
import GenericCalendar from "../../components/organisms/GenericCalendar";
import GenericStatistics from "../../components/organisms/GenericStatistics";
import { AppLayout } from "../../components/templates/AppLayout";
import { useUserStore } from "../../stores/userStore";

const { Title, Text } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

export default function HospitalSchedulesManagement() {
  const { user } = useUserStore();
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const { data, isLoading } = useAllSchedules(
    { meetingType: "withDoctor" },
    { page: 1, size: 9999 }
  );

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [localSchedules, setLocalSchedules] = useState<AllSchedules[]>([]);

  const mergedSchedules: AllSchedules[] = useMemo(() => {
    return [...(data?.result || []), ...localSchedules];
  }, [data?.result, localSchedules]);

  const selectedDateSchedules = useMemo(
    () =>
      mergedSchedules.filter(
        (s) =>
          dayjs(s.meetingTime).format("YYYY-MM-DD") ===
          selectedDate.format("YYYY-MM-DD")
      ),
    [mergedSchedules, selectedDate]
  );

  const currentMonthSchedules = useMemo(
    () =>
      mergedSchedules.filter(
        (s) =>
          dayjs(s.meetingTime).format("YYYY-MM") ===
          selectedDate.format("YYYY-MM")
      ),
    [mergedSchedules, selectedDate]
  );

  const handleDateSelect = (date: Dayjs) => setSelectedDate(date);

  const handleOpenCreate = () => setCreateModalOpen(true);
  const handleCloseCreate = () => {
    setCreateModalOpen(false);
    form.resetFields();
  };

  const handleCreate = async () => {
    try {
      const values = await form.validateFields();

      const date: Dayjs = values.date;
      const time: Dayjs = values.time;
      const meetingTime = dayjs(
        `${date.format("YYYY-MM-DD")} ${time.format("HH:mm")}`,
        "YYYY-MM-DD HH:mm"
      ).toDate();

      const newItem: AllSchedules = {
        id: Date.now(),
        title: values.title,
        meetingTime,
        status: "PENDING",
        meetingType: "withDoctor",
        content: values.note || "",
        classification: values.department || null,
        hospitalName: values.hospitalName || null,
        doctorName: values.doctorName || null,
        nurse: {
          id: (user as any)?.id || 0,
          name: (user as any)?.name || "간호사",
          email: (user as any)?.email || "",
          phoneNumber: (user as any)?.phoneNumber || "",
        },
        guardian: {
          id: 0,
          name: values.guardianName || "보호자",
          email: "",
          phoneNumber: "",
        },
        senior: {
          id: 0,
          name: values.patientName,
          gender: "MALE",
          note: "",
          age: 0,
        },
        startedAt: meetingTime,
        endedAt: dayjs(meetingTime).add(1, "hour").toDate(),
      };

      setLocalSchedules((prev) => [newItem, ...prev]);
      message.success("병원 일정이 생성되었습니다.");
      handleCloseCreate();
    } catch (e) {
      // validation errors are handled by antd
    }
  };

  const handleDeleteLocal = (id: number) => {
    Modal.confirm({
      title: "일정 삭제",
      content: "생성한 로컬 일정을 삭제하시겠습니까?",
      okText: "삭제",
      cancelText: "취소",
      onOk: () => {
        setLocalSchedules((prev) => prev.filter((s) => s.id !== id));
        message.success("삭제되었습니다.");
      },
    });
  };

  const renderHospitalInfo = (s: AllSchedules) => (
    <>
      {s.hospitalName && (
        <p className="text-gray-700 text-sm mb-1">{s.hospitalName}</p>
      )}
      {s.classification && (
        <p className="text-gray-600 text-sm mb-1">{s.classification}</p>
      )}
      {s.doctorName && (
        <p className="text-gray-500 text-xs">담당의: {s.doctorName}</p>
      )}
    </>
  );

  const calculateDepartmentStatistics = () => {
    const departmentCounts = currentMonthSchedules.reduce((acc, s) => {
      const dept = s.hospitalName || "기타";
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const colors = [
      "#059669",
      "#2563eb",
      "#7c3aed",
      "#dc2626",
      "#ea580c",
      "#65a30d",
      "#0891b2",
      "#7c2d12",
      "#be185d",
      "#1e40af",
    ];

    const statistics = [
      {
        title: "총 병원 일정",
        value: currentMonthSchedules.length,
        color: "#1f2937",
      },
      ...Object.entries(departmentCounts).map(([dept, count], idx) => ({
        title: dept,
        value: count,
        color: colors[idx % colors.length],
      })),
    ];
    return statistics;
  };

  const getStatusColor = (status: AllSchedules["status"]) => {
    switch (status) {
      case "PENDING":
        return "orange";
      case "CONDUCTED":
        return "green";
      case "CANCELLED":
        return "red";
      default:
        return "default";
    }
  };

  return (
    <AppLayout>
      <div className="w-full">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Avatar
                size={48}
                style={{ backgroundColor: "#1890ff" }}
                icon={<UserOutlined />}
              />
              <div>
                <Title level={3} style={{ margin: 0, color: "#262626" }}>
                  병원 일정 관리
                </Title>
                <Text type="secondary" style={{ fontSize: 14 }}>
                  병원 일정을 생성하고 관리할 수 있습니다.
                </Text>
              </div>
            </div>
            <Space>
              <AntButton
                type="primary"
                icon={<PlusOutlined />}
                onClick={handleOpenCreate}
              >
                새 병원 일정 생성
              </AntButton>
            </Space>
          </div>
        </div>

        <Row gutter={[24, 24]} className="items-stretch">
          <Col xs={24} lg={16}>
            <Card className="h-full" styles={{ body: { padding: "16px" } }}>
              <GenericCalendar
                items={mergedSchedules}
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
                className="hospital-calendar"
              />
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card
              className="h-full"
              title="병원 일정 목록"
              styles={{ body: { padding: "16px" } }}
            >
              <Collapse ghost>
                {mergedSchedules.map((s) => (
                  <Panel
                    key={s.id}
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
                            {dayjs(s.meetingTime).format(
                              "YYYY년 M월 D일 (ddd) HH:mm"
                            )}
                          </span>
                          <div
                            style={{
                              fontSize: 12,
                              color: "#666",
                              marginTop: 2,
                            }}
                          >
                            {s.senior.name} 어르신{" "}
                            {s.hospitalName ? `- ${s.hospitalName}` : ""}
                          </div>
                        </div>
                        <Space size="small">
                          <Tag color={getStatusColor(s.status)}>{s.status}</Tag>
                          {localSchedules.some((ls) => ls.id === s.id) && (
                            <AntButton
                              size="small"
                              type="text"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteLocal(s.id);
                              }}
                            >
                              삭제
                            </AntButton>
                          )}
                        </Space>
                      </div>
                    }
                    style={{
                      marginBottom: 8,
                      border: "1px solid #f0f0f0",
                      borderRadius: 6,
                    }}
                  >
                    {renderHospitalInfo(s)}
                    {s.content && (
                      <div style={{ marginTop: 8 }}>
                        <Text type="secondary">메모: {s.content}</Text>
                      </div>
                    )}
                  </Panel>
                ))}
              </Collapse>
            </Card>
          </Col>
        </Row>

        <GenericStatistics
          title="이번 달 통계"
          statistics={calculateDepartmentStatistics()}
        />

        <Modal
          title="새 병원 일정 생성"
          open={createModalOpen}
          onOk={handleCreate}
          onCancel={handleCloseCreate}
          okText="생성"
          cancelText="취소"
          width={640}
        >
          <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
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
                <Form.Item name="guardianName" label="보호자명">
                  <Input placeholder="보호자명" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="hospitalName"
                  label="병원명"
                  rules={[{ required: true, message: "병원명을 입력해주세요" }]}
                >
                  <Input placeholder="예: 서울대병원" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="department" label="진료과">
                  <Input placeholder="예: 내과" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="doctorName" label="담당의">
                  <Input placeholder="담당 의사명" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="title"
                  label="제목"
                  rules={[{ required: true, message: "제목을 입력해주세요" }]}
                >
                  <Input placeholder="일정 제목" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="date"
                  label="상담 날짜"
                  rules={[{ required: true, message: "날짜를 선택해주세요" }]}
                >
                  <DatePicker style={{ width: "100%" }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="time"
                  label="상담 시간"
                  rules={[{ required: true, message: "시간을 선택해주세요" }]}
                >
                  <TimePicker format="HH:mm" style={{ width: "100%" }} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="note" label="메모">
              <Input placeholder="메모를 입력해주세요" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </AppLayout>
  );
}
