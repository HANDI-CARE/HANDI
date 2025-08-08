import {
  BellOutlined,
  DatabaseOutlined,
  DownloadOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  ReloadOutlined,
  SaveOutlined,
  SecurityScanOutlined,
  SettingOutlined,
  TeamOutlined,
  UploadOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Button as AntButton,
  Avatar,
  Badge,
  Col,
  Divider,
  Form,
  Input,
  InputNumber,
  List,
  Modal,
  Row,
  Select,
  Switch,
  Tabs,
  Tag,
  TimePicker,
  message,
} from "antd";
import dayjs from "dayjs";
import { useState } from "react";
import { Card } from "../../components/atoms";
import { AppLayout } from "../../components/templates/AppLayout";

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

export default function AdminSettings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [backupModalVisible, setBackupModalVisible] = useState(false);

  // 시스템 설정 상태
  const [systemSettings, setSystemSettings] = useState({
    hospitalName: "한디병원",
    maxPatients: 1000,
    consultationDuration: 30,
    autoBackup: true,
    backupTime: "02:00",
    notificationEnabled: true,
    maintenanceMode: false,
    sessionTimeout: 30,
    maxFileSize: 10,
    allowedFileTypes: ["jpg", "png", "pdf", "doc", "docx"],
  });

  // 사용자 관리 상태
  const [users, setUsers] = useState([
    {
      id: 1,
      name: "김관리자",
      role: "admin",
      email: "admin@handi.com",
      status: "active",
      lastLogin: "2024-01-15 10:30",
    },
    {
      id: 2,
      name: "이간호사",
      role: "nurse",
      email: "nurse1@handi.com",
      status: "active",
      lastLogin: "2024-01-15 09:15",
    },
    {
      id: 3,
      name: "박의사",
      role: "doctor",
      email: "doctor1@handi.com",
      status: "inactive",
      lastLogin: "2024-01-14 16:45",
    },
    {
      id: 4,
      name: "최간호사",
      role: "nurse",
      email: "nurse2@handi.com",
      status: "active",
      lastLogin: "2024-01-15 08:30",
    },
  ]);

  // 보안 로그 상태
  const [securityLogs, setSecurityLogs] = useState([
    {
      id: 1,
      user: "김관리자",
      action: "로그인",
      ip: "192.168.1.100",
      time: "2024-01-15 10:30:15",
      status: "success",
    },
    {
      id: 2,
      user: "이간호사",
      action: "환자 정보 수정",
      ip: "192.168.1.101",
      time: "2024-01-15 09:15:22",
      status: "success",
    },
    {
      id: 3,
      user: "unknown",
      action: "로그인 시도",
      ip: "203.241.xxx.xxx",
      time: "2024-01-15 08:45:10",
      status: "failed",
    },
    {
      id: 4,
      user: "박의사",
      action: "로그아웃",
      ip: "192.168.1.102",
      time: "2024-01-14 16:45:30",
      status: "success",
    },
  ]);

  const handleSaveSettings = async (values: any) => {
    setLoading(true);
    try {
      // API 호출 시뮬레이션
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSystemSettings({ ...systemSettings, ...values });
      message.success("설정이 성공적으로 저장되었습니다.");
    } catch (error) {
      message.error("설정 저장 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackup = () => {
    setBackupModalVisible(true);
  };

  const handleUserStatusChange = (userId: number, status: string) => {
    setUsers(
      users.map((user) => (user.id === userId ? { ...user, status } : user)),
    );
    message.success("사용자 상태가 변경되었습니다.");
  };

  const handlePasswordChange = (values: any) => {
    message.success("비밀번호가 변경되었습니다.");
  };

  const systemInfo = {
    version: "1.2.0",
    lastUpdate: "2024-01-10",
    databaseSize: "2.3 GB",
    uptime: "15일 8시간 32분",
    activeUsers: 12,
    totalPatients: 847,
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">시스템 설정</h1>
            <p className="text-gray-600 mt-1">
              병원 관리 시스템의 설정을 관리합니다
            </p>
          </div>
          <div className="flex gap-2">
            <AntButton icon={<ReloadOutlined />}>새로고침</AntButton>
            <AntButton type="primary" icon={<SaveOutlined />} loading={loading}>
              모든 설정 저장
            </AntButton>
          </div>
        </div>

        <Tabs defaultActiveKey="general" size="large">
          <TabPane
            tab={
              <span>
                <SettingOutlined />
                일반 설정
              </span>
            }
            key="general"
          >
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={16}>
                <Card title="기본 정보">
                  <Form
                    form={form}
                    layout="vertical"
                    initialValues={systemSettings}
                    onFinish={handleSaveSettings}
                  >
                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item
                          label="병원명"
                          name="hospitalName"
                          rules={[
                            {
                              required: true,
                              message: "병원명을 입력해주세요",
                            },
                          ]}
                        >
                          <Input placeholder="병원명을 입력하세요" />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={12}>
                        <Form.Item
                          label="최대 환자 수"
                          name="maxPatients"
                          rules={[
                            {
                              required: true,
                              message: "최대 환자 수를 입력해주세요",
                            },
                          ]}
                        >
                          <InputNumber
                            min={1}
                            max={10000}
                            style={{ width: "100%" }}
                            placeholder="최대 환자 수"
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col xs={24} md={12}>
                        <Form.Item
                          label="상담 시간 (분)"
                          name="consultationDuration"
                          rules={[
                            {
                              required: true,
                              message: "상담 시간을 입력해주세요",
                            },
                          ]}
                        >
                          <InputNumber
                            min={10}
                            max={120}
                            style={{ width: "100%" }}
                            placeholder="상담 시간"
                          />
                        </Form.Item>
                      </Col>
                      <Col xs={24} md={12}>
                        <Form.Item
                          label="세션 타임아웃 (분)"
                          name="sessionTimeout"
                          rules={[
                            {
                              required: true,
                              message: "세션 타임아웃을 입력해주세요",
                            },
                          ]}
                        >
                          <InputNumber
                            min={5}
                            max={480}
                            style={{ width: "100%" }}
                            placeholder="세션 타임아웃"
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item>
                      <AntButton
                        type="primary"
                        htmlType="submit"
                        loading={loading}
                      >
                        설정 저장
                      </AntButton>
                    </Form.Item>
                  </Form>
                </Card>
              </Col>

              <Col xs={24} lg={8}>
                <Card title="시스템 정보">
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">버전:</span>
                      <span className="font-medium">{systemInfo.version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">마지막 업데이트:</span>
                      <span className="font-medium">
                        {systemInfo.lastUpdate}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">데이터베이스 크기:</span>
                      <span className="font-medium">
                        {systemInfo.databaseSize}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">가동 시간:</span>
                      <span className="font-medium">{systemInfo.uptime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">활성 사용자:</span>
                      <span className="font-medium">
                        {systemInfo.activeUsers}명
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">총 환자 수:</span>
                      <span className="font-medium">
                        {systemInfo.totalPatients}명
                      </span>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* 보안 설정 */}
          <TabPane
            tab={
              <span>
                <SecurityScanOutlined />
                보안 설정
              </span>
            }
            key="security"
          >
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={12}>
                <Card title="비밀번호 정책">
                  <Form layout="vertical" onFinish={handlePasswordChange}>
                    <Form.Item
                      label="현재 비밀번호"
                      name="currentPassword"
                      rules={[
                        {
                          required: true,
                          message: "현재 비밀번호를 입력해주세요",
                        },
                      ]}
                    >
                      <Input.Password
                        placeholder="현재 비밀번호"
                        iconRender={(visible) =>
                          visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                        }
                      />
                    </Form.Item>
                    <Form.Item
                      label="새 비밀번호"
                      name="newPassword"
                      rules={[
                        {
                          required: true,
                          message: "새 비밀번호를 입력해주세요",
                        },
                        {
                          min: 8,
                          message: "비밀번호는 최소 8자 이상이어야 합니다",
                        },
                      ]}
                    >
                      <Input.Password
                        placeholder="새 비밀번호"
                        iconRender={(visible) =>
                          visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                        }
                      />
                    </Form.Item>
                    <Form.Item
                      label="새 비밀번호 확인"
                      name="confirmPassword"
                      rules={[
                        {
                          required: true,
                          message: "비밀번호 확인을 입력해주세요",
                        },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (
                              !value ||
                              getFieldValue("newPassword") === value
                            ) {
                              return Promise.resolve();
                            }
                            return Promise.reject(
                              new Error("비밀번호가 일치하지 않습니다"),
                            );
                          },
                        }),
                      ]}
                    >
                      <Input.Password
                        placeholder="새 비밀번호 확인"
                        iconRender={(visible) =>
                          visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                        }
                      />
                    </Form.Item>
                    <Form.Item>
                      <AntButton type="primary" htmlType="submit">
                        비밀번호 변경
                      </AntButton>
                    </Form.Item>
                  </Form>
                </Card>
              </Col>

              <Col xs={24} lg={12}>
                <Card
                  title="보안 로그"
                  extra={<AntButton size="small">전체 보기</AntButton>}
                >
                  <List
                    size="small"
                    dataSource={securityLogs.slice(0, 5)}
                    renderItem={(log) => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={
                            <Badge
                              status={
                                log.status === "success" ? "success" : "error"
                              }
                              size="small"
                            />
                          }
                          title={
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-medium">
                                {log.user}
                              </span>
                              <span className="text-xs text-gray-500">
                                {log.time}
                              </span>
                            </div>
                          }
                          description={
                            <div className="text-xs text-gray-600">
                              {log.action} - {log.ip}
                            </div>
                          }
                        />
                      </List.Item>
                    )}
                  />
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* 사용자 관리 */}
          <TabPane
            tab={
              <span>
                <TeamOutlined />
                사용자 관리
              </span>
            }
            key="users"
          >
            <Card
              title="사용자 목록"
              extra={<AntButton type="primary">새 사용자 추가</AntButton>}
            >
              <List
                dataSource={users}
                renderItem={(user) => (
                  <List.Item
                    actions={[
                      <Select
                        key="status"
                        value={user.status}
                        style={{ width: 100 }}
                        onChange={(value) =>
                          handleUserStatusChange(user.id, value)
                        }
                      >
                        <Option value="active">활성</Option>
                        <Option value="inactive">비활성</Option>
                      </Select>,
                      <AntButton size="small">수정</AntButton>,
                      <AntButton size="small" danger>
                        삭제
                      </AntButton>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} />}
                      title={
                        <div className="flex items-center gap-2">
                          <span>{user.name}</span>
                          <Tag
                            color={
                              user.role === "admin"
                                ? "red"
                                : user.role === "doctor"
                                  ? "blue"
                                  : "green"
                            }
                          >
                            {user.role === "admin"
                              ? "관리자"
                              : user.role === "doctor"
                                ? "의사"
                                : "간호사"}
                          </Tag>
                          <Badge
                            status={
                              user.status === "active" ? "success" : "default"
                            }
                            text={user.status === "active" ? "활성" : "비활성"}
                          />
                        </div>
                      }
                      description={
                        <div>
                          <div>{user.email}</div>
                          <div className="text-xs text-gray-500">
                            마지막 로그인: {user.lastLogin}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </TabPane>

          {/* 백업 및 복구 */}
          <TabPane
            tab={
              <span>
                <DatabaseOutlined />
                백업 및 복구
              </span>
            }
            key="backup"
          >
            <Row gutter={[24, 24]}>
              <Col xs={24} lg={12}>
                <Card title="자동 백업 설정">
                  <Form layout="vertical">
                    <Form.Item label="자동 백업">
                      <Switch
                        checked={systemSettings.autoBackup}
                        onChange={(checked) =>
                          setSystemSettings({
                            ...systemSettings,
                            autoBackup: checked,
                          })
                        }
                      />
                    </Form.Item>
                    <Form.Item label="백업 시간">
                      <TimePicker
                        format="HH:mm"
                        defaultValue={dayjs(systemSettings.backupTime, "HH:mm")}
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                    <Form.Item label="최대 파일 크기 (MB)">
                      <InputNumber
                        min={1}
                        max={100}
                        value={systemSettings.maxFileSize}
                        onChange={(value) =>
                          setSystemSettings({
                            ...systemSettings,
                            maxFileSize: value || 10,
                          })
                        }
                        style={{ width: "100%" }}
                      />
                    </Form.Item>
                    <Form.Item label="허용된 파일 형식">
                      <Select
                        mode="tags"
                        value={systemSettings.allowedFileTypes}
                        onChange={(value) =>
                          setSystemSettings({
                            ...systemSettings,
                            allowedFileTypes: value,
                          })
                        }
                        placeholder="파일 형식을 선택하세요"
                      >
                        <Option value="jpg">JPG</Option>
                        <Option value="png">PNG</Option>
                        <Option value="pdf">PDF</Option>
                        <Option value="doc">DOC</Option>
                        <Option value="docx">DOCX</Option>
                      </Select>
                    </Form.Item>
                  </Form>
                </Card>
              </Col>

              <Col xs={24} lg={12}>
                <Card title="수동 백업">
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium mb-2">최근 백업</h4>
                      <div className="text-sm text-gray-600">
                        <div>마지막 백업: 2024-01-15 02:00</div>
                        <div>백업 크기: 2.1 GB</div>
                        <div>상태: 성공</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <AntButton
                        type="primary"
                        icon={<DownloadOutlined />}
                        block
                        onClick={handleBackup}
                      >
                        지금 백업하기
                      </AntButton>
                      <AntButton icon={<UploadOutlined />} block>
                        백업 파일 복원
                      </AntButton>
                    </div>
                  </div>
                </Card>
              </Col>
            </Row>
          </TabPane>

          {/* 알림 설정 */}
          <TabPane
            tab={
              <span>
                <BellOutlined />
                알림 설정
              </span>
            }
            key="notifications"
          >
            <Card title="알림 관리">
              <Form layout="vertical">
                <Form.Item label="시스템 알림">
                  <Switch
                    checked={systemSettings.notificationEnabled}
                    onChange={(checked) =>
                      setSystemSettings({
                        ...systemSettings,
                        notificationEnabled: checked,
                      })
                    }
                  />
                </Form.Item>

                <Divider>알림 유형</Divider>

                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="환자 등록 알림">
                      <Switch defaultChecked />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="상담 예약 알림">
                      <Switch defaultChecked />
                    </Form.Item>
                  </Col>
                </Row>

                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="시스템 오류 알림">
                      <Switch defaultChecked />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="백업 완료 알림">
                      <Switch defaultChecked />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item label="알림 수신자">
                  <Select
                    mode="multiple"
                    placeholder="알림을 받을 사용자를 선택하세요"
                    defaultValue={["admin@handi.com"]}
                  >
                    <Option value="admin@handi.com">
                      김관리자 (admin@handi.com)
                    </Option>
                    <Option value="nurse1@handi.com">
                      이간호사 (nurse1@handi.com)
                    </Option>
                    <Option value="doctor1@handi.com">
                      박의사 (doctor1@handi.com)
                    </Option>
                  </Select>
                </Form.Item>
              </Form>
            </Card>
          </TabPane>
        </Tabs>

        {/* 백업 모달 */}
        <Modal
          title="백업 진행 중"
          open={backupModalVisible}
          onCancel={() => setBackupModalVisible(false)}
          footer={null}
        >
          <div className="text-center py-8">
            <div className="mb-4">
              <DatabaseOutlined className="text-4xl text-blue-500" />
            </div>
            <h3 className="text-lg font-medium mb-2">백업이 진행 중입니다</h3>
            <p className="text-gray-600 mb-4">잠시만 기다려주세요...</p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: "45%" }}
              ></div>
            </div>
            <div className="text-sm text-gray-500 mt-2">45% 완료</div>
          </div>
        </Modal>
      </div>
    </AppLayout>
  );
}
