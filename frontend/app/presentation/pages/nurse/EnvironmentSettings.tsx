import { Typography, Avatar, Space, Card, Row, Col, Form, Input, Button, Select, Switch, Divider, Upload, message, Alert } from "antd";
import { UserOutlined, SettingOutlined, BellOutlined, SecurityScanOutlined, UploadOutlined } from "@ant-design/icons";
import { AppLayout } from "../../components/templates/AppLayout";
import { useAuthStore } from "../../stores/authStore";
import dayjs from "dayjs";
import { useState } from "react";

const { Title, Text } = Typography;
const { Option } = Select;

export default function EnvironmentSettings() {
  const { user } = useAuthStore();
  const [form] = Form.useForm();

  const handleSaveProfile = () => {
    message.success('프로필이 저장되었습니다.');
  };

  const handleChangePassword = () => {
    message.success('비밀번호가 변경되었습니다.');
  };

  const uploadProps = {
    name: 'file',
    action: 'https://run.mocky.io/v3/435e224c-44fb-4773-9faf-380c5e6a2188',
    headers: {
      authorization: 'authorization-text',
    },
    onChange(info: any) {
      if (info.file.status !== 'uploading') {
        console.log(info.file, info.fileList);
      }
      if (info.file.status === 'done') {
        message.success(`${info.file.name} 파일이 업로드되었습니다.`);
      } else if (info.file.status === 'error') {
        message.error(`${info.file.name} 파일 업로드에 실패했습니다.`);
      }
    },
  };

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
                icon={<SettingOutlined />}
              />
              <div>
                <Title level={3} style={{ margin: 0, color: '#262626' }}>
                  환경 설정
                </Title>
                <Text type="secondary" style={{ fontSize: '14px' }}>
                  개인 정보와 환경을 설정하세요.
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
          {/* 개인 정보 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <UserOutlined style={{ marginRight: '8px' }} />
                  개인 정보
                </span>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <Upload {...uploadProps}>
                  <Avatar 
                    size={80} 
                    icon={<UserOutlined />}
                    style={{ cursor: 'pointer' }}
                  />
                  <div style={{ marginTop: '8px' }}>
                    <Button icon={<UploadOutlined />} type="link">
                      프로필 사진 변경
                    </Button>
                  </div>
                </Upload>
              </div>

              <Form layout="vertical">
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="이름" name="name" initialValue={user?.name}>
                      <Input placeholder="이름" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="직책" name="position">
                      <Input placeholder="간호사" />
                    </Form.Item>
                  </Col>
                </Row>
                <Row gutter={16}>
                  <Col span={12}>
                    <Form.Item label="이메일" name="email">
                      <Input placeholder="nurse@handi.com" />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item label="전화번호" name="phone">
                      <Input placeholder="010-1234-5678" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label="부서" name="department">
                  <Input placeholder="간호부" />
                </Form.Item>
                <Form.Item label="자기소개" name="bio">
                  <Input.TextArea rows={3} placeholder="자기소개를 입력하세요..." />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" onClick={handleSaveProfile}>
                    저장
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* 보안 설정 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <SecurityScanOutlined style={{ marginRight: '8px' }} />
                  보안 설정
                </span>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
              <Alert
                message="보안 강화"
                description="정기적으로 비밀번호를 변경하고 2단계 인증을 활성화하는 것을 권장합니다."
                type="info"
                showIcon
                style={{ marginBottom: '16px' }}
              />

              <Form layout="vertical">
                <Form.Item label="현재 비밀번호" name="currentPassword">
                  <Input.Password placeholder="현재 비밀번호" />
                </Form.Item>
                <Form.Item label="새 비밀번호" name="newPassword">
                  <Input.Password placeholder="새 비밀번호" />
                </Form.Item>
                <Form.Item label="새 비밀번호 확인" name="confirmPassword">
                  <Input.Password placeholder="새 비밀번호 확인" />
                </Form.Item>
                <Form.Item>
                  <Button type="primary" onClick={handleChangePassword}>
                    비밀번호 변경
                  </Button>
                </Form.Item>
              </Form>

              <Divider />

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>2단계 인증</Text>
                  <Switch />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  로그인 시 추가 보안을 위해 2단계 인증을 사용합니다.
                </Text>
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>세션 관리</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  다른 기기에서 로그인할 때 알림을 받습니다.
                </Text>
              </div>
            </Card>
          </Col>

          {/* 알림 설정 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <BellOutlined style={{ marginRight: '8px' }} />
                  알림 설정
                </span>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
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
                  <Text>푸시 알림</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  브라우저에서 실시간 알림을 받습니다.
                </Text>
              </div>
              
              <Divider />
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>상담 알림</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  상담 일정과 관련된 알림을 받습니다.
                </Text>
              </div>
              
              <Divider />
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>환자 알림</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  환자 상태 변화와 관련된 알림을 받습니다.
                </Text>
              </div>
              
              <Divider />
              
              <Form.Item label="알림 빈도" name="notificationFrequency">
                <Select defaultValue="immediate">
                  <Option value="immediate">즉시</Option>
                  <Option value="hourly">1시간마다</Option>
                  <Option value="daily">하루에 한 번</Option>
                  <Option value="weekly">주에 한 번</Option>
                </Select>
              </Form.Item>
            </Card>
          </Col>

          {/* 테마 및 표시 설정 */}
          <Col xs={24} lg={12}>
            <Card 
              title={
                <span>
                  <SettingOutlined style={{ marginRight: '8px' }} />
                  테마 및 표시
                </span>
              }
              style={{ borderRadius: '8px', boxShadow: '0 1px 2px rgba(0,0,0,0.03)' }}
            >
              <Form.Item label="테마" name="theme">
                <Select defaultValue="light">
                  <Option value="light">라이트 모드</Option>
                  <Option value="dark">다크 모드</Option>
                  <Option value="auto">시스템 설정 따르기</Option>
                </Select>
              </Form.Item>
              
              <Form.Item label="언어" name="language">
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
              
              <Form.Item label="날짜 형식" name="dateFormat">
                <Select defaultValue="YYYY-MM-DD">
                  <Option value="YYYY-MM-DD">2025-01-15</Option>
                  <Option value="MM/DD/YYYY">01/15/2025</Option>
                  <Option value="DD/MM/YYYY">15/01/2025</Option>
                </Select>
              </Form.Item>
              
              <Form.Item label="시간 형식" name="timeFormat">
                <Select defaultValue="24">
                  <Option value="24">24시간 (14:30)</Option>
                  <Option value="12">12시간 (2:30 PM)</Option>
                </Select>
              </Form.Item>
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>애니메이션 효과</Text>
                  <Switch defaultChecked />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  페이지 전환과 인터랙션에 애니메이션을 적용합니다.
                </Text>
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <Text>고대비 모드</Text>
                  <Switch />
                </div>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  시각적 접근성을 위해 고대비 색상을 사용합니다.
                </Text>
              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </AppLayout>
  );
}
