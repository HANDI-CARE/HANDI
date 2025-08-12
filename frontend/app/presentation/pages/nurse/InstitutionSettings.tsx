import { Typography, Avatar, Space, Card, Row, Col, Form, Input, Button, Select, Switch, Divider, Table, Tag, Modal, message } from "antd";
import { UserOutlined, SettingOutlined, TeamOutlined, BankOutlined, PhoneOutlined, MailOutlined, GlobalOutlined } from "@ant-design/icons";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import dayjs from "dayjs";
import { useState } from "react";

const { Title, Text } = Typography;
const { Option } = Select;

// 목업 사용자 데이터
const mockUsers = [
  {
    id: "1",
    name: "김간호사",
    email: "nurse.kim@handi.com",
    role: "간호사",
    department: "간호부",
    status: "활성",
    lastLogin: "2025-01-15 09:30",
  },
  {
    id: "2",
    name: "박의사",
    email: "doctor.park@handi.com",
    role: "의사",
    department: "내과",
    status: "활성",
    lastLogin: "2025-01-15 08:45",
  },
  {
    id: "3",
    name: "이관리자",
    email: "admin.lee@handi.com",
    role: "관리자",
    department: "행정팀",
    status: "활성",
    lastLogin: "2025-01-15 10:15",
  },
];

export default function InstitutionSettings() {
  const { user } = useAuthStore();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const handleAddUser = () => {
    setIsModalVisible(true);
  };

  const handleSaveUser = () => {
    form.validateFields().then(values => {
      message.success('사용자가 추가되었습니다.');
      setIsModalVisible(false);
      form.resetFields();
    });
  };

  const columns = [
    {
      title: '이름',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '이메일',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '역할',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === '관리자' ? 'red' : role === '의사' ? 'blue' : 'green'}>
          {role}
        </Tag>
      ),
    },
    {
      title: '부서',
      dataIndex: 'department',
      key: 'department',
    },
    {
      title: '상태',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === '활성' ? 'green' : 'red'}>
          {status}
        </Tag>
      ),
    },
    {
      title: '마지막 로그인',
      dataIndex: 'lastLogin',
      key: 'lastLogin',
    },
    {
      title: '작업',
      key: 'action',
      render: () => (
        <Space size="small">
          <Button size="small" type="text">수정</Button>
          <Button size="small" type="text" danger>삭제</Button>
        </Space>
      ),
    },
  ];

  return (
    <AppLayout>
      <div style={{ padding: '24px', background: '#f5f5f5', minHeight: '100vh' }}>
        {/* 헤더 섹션 */}
        <div style={{ marginBottom: '24px', background: 'white', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Avatar 
                size={48} 
                style={{ backgroundColor: '#1890ff' }}
                icon={<BankOutlined />}
              />
              <div>
                <Title level={3} style={{ margin: 0, color: '#262626' }}>
                  기관 설정
                </Title>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  기관 정보와 사용자 관리를 설정하세요.
                </Text>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <Text type="secondary" style={{ fontSize: '14px' }}>
                {dayjs().format("YYYY년 M월 D일 dddd")}
              </Text>
            </div>
          </div>
        </div>

        <Row gutter={[24, 24]}>
          {/* 기관 정보 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <BankOutlined style={{ marginRight: '8px' }} />
                  기관 정보
                </span>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="기관명" name="institutionName">
                      <Input placeholder="한디 요양병원" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="사업자등록번호" name="businessNumber">
                      <Input placeholder="123-45-67890" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="대표자명" name="representative">
                      <Input placeholder="홍길동" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="전화번호" name="phone">
                      <Input placeholder="02-1234-5678" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label="주소" name="address">
                  <Input placeholder="서울시 강남구 테헤란로 123" />
                </Form.Item>
                <Form.Item label="이메일" name="email">
                  <Input placeholder="contact@handi.com" />
                </Form.Item>
                <Form.Item label="웹사이트" name="website">
                  <Input placeholder="https://www.handi.com" />
                </Form.Item>
                <Form.Item>
                  <Button type="primary">저장</Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* 시스템 설정 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <SettingOutlined style={{ marginRight: '8px' }} />
                  시스템 설정
                </span>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>자동 로그아웃</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  30분 동안 활동이 없으면 자동으로 로그아웃됩니다.
                </Text>
              </div>
              
              <Divider />
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>이메일 알림</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  중요한 업데이트와 알림을 이메일로 받습니다.
                </Text>
              </div>
              
              <Divider />
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>데이터 백업</Text>
                  <Switch />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  매일 자동으로 데이터를 백업합니다.
                </Text>
              </div>
              
              <Divider />
              
              <Form.Item label="언어 설정" name="language">
                <Select defaultValue="ko">
                  <Option value="ko">한국어</Option>
                  <Option value="en">English</Option>
                  <Option value="ja">日本語</Option>
                </Select>
              </Form.Item>
              
              <Form.Item label="시간대" name="timezone">
                <Select defaultValue="Asia/Seoul">
                  <Option value="Asia/Seoul">Asia/Seoul (UTC+9)</Option>
                  <Option value="UTC">UTC (UTC+0)</Option>
                  <Option value="America/New_York">America/New_York (UTC-5)</Option>
                </Select>
              </Form.Item>
            </Card>
          </Col>

          {/* 사용자 관리 */}
          <Col xs={24}>
            <Card 
              title={
                <span>
                  <TeamOutlined style={{ marginRight: '8px' }} />
                  사용자 관리
                </span>
              }
              extra={
                <Button type="primary" onClick={handleAddUser}>
                  사용자 추가
                </Button>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
              <Table 
                columns={columns} 
                dataSource={mockUsers} 
                rowKey="id"
                pagination={{ pageSize: 10 }}
              />
            </Card>
          </Col>
        </Row>

        {/* 사용자 추가 모달 */}
        <Modal
          title="사용자 추가"
          open={isModalVisible}
          onOk={handleSaveUser}
          onCancel={() => {
            setIsModalVisible(false);
            form.resetFields();
          }}
          okText="추가"
          cancelText="취소"
          width={600}
        >
          <Form
            form={form}
            layout="vertical"
            style={{ marginTop: '16px' }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="name"
                  label="이름"
                  rules={[{ required: true, message: '이름을 입력해주세요' }]}
                >
                  <Input placeholder="이름" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="email"
                  label="이메일"
                  rules={[{ required: true, message: '이메일을 입력해주세요' }]}
                >
                  <Input placeholder="email@handi.com" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="role"
                  label="역할"
                  rules={[{ required: true, message: '역할을 선택해주세요' }]}
                >
                  <Select placeholder="역할 선택">
                    <Option value="간호사">간호사</Option>
                    <Option value="의사">의사</Option>
                    <Option value="관리자">관리자</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="department"
                  label="부서"
                  rules={[{ required: true, message: '부서를 입력해주세요' }]}
                >
                  <Input placeholder="부서명" />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>
      </div>
    </AppLayout>
  );
}
