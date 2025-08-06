import React, { useState } from 'react';
import { 
  Button, 
  Card, 
  Typography, 
  Row, 
  Col, 
  Avatar,
  Space,
  Steps
} from 'antd';
import { 
  UserOutlined, 
  HeartOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { AppLayout } from '../../components/templates/AppLayout';

const { Title, Text } = Typography;
const { Step } = Steps;

export default function RoleSelection() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
  };

  const handleContinue = () => {
    if (selectedRole) {
      // 선택된 역할을 로컬 스토리지에 저장
      localStorage.setItem('selectedRole', selectedRole);
      navigate('/organization-code');
    }
  };

  const steps = [
    {
      title: '역할 선택',
      description: '간호사 또는 보호자 선택',
    },
    {
      title: '기관 코드 입력',
      description: '소속 기관 코드 입력',
    },
    {
      title: '추가 정보 입력',
      description: '필수 정보 입력',
    },
  ];

  const roles = [
    {
      key: 'nurse',
      title: '간호사',
      icon: <UserOutlined />,
      description: '환자 케어 계획 및 태스크 관리',
      features: [
        '환자 상태 모니터링',
        '케어 계획 수립',
        '의료 기록 관리',
        '상담 일정 관리'
      ],
      color: 'bg-blue-500'
    },
    {
      key: 'guardian',
      title: '보호자',
      icon: <HeartOutlined />,
      description: '환자 상태 모니터링 및 케어 지원',
      features: [
        '환자 상태 확인',
        '상담 일정 확인',
        '의료진과 소통',
        '케어 기록 확인'
      ],
      color: 'bg-green-500'
    }
  ];

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="max-w-4xl w-full px-8">
          {/* Steps */}
          <div className="mb-8">
            <Steps current={0} size="small">
              {steps.map((step, index) => (
                <Step
                  key={index}
                  title={step.title}
                  description={step.description}
                />
              ))}
            </Steps>
          </div>

          <div className="text-center mb-12">
            <Title level={2} className="mb-4">
              역할을 선택해주세요
            </Title>
            <Text type="secondary" className="text-lg">
              어떤 역할로 Handi를 사용하시나요?
            </Text>
          </div>

          <Row gutter={[24, 24]} className="mb-12">
            {roles.map((role) => (
              <Col xs={24} md={12} key={role.key}>
                <Card
                  hoverable
                  className={`text-center cursor-pointer transition-all h-full ${
                    selectedRole === role.key ? 'border-teal-500 bg-teal-50' : ''
                  }`}
                  onClick={() => handleRoleSelect(role.key)}
                >
                  <Avatar 
                    size={80} 
                    icon={role.icon} 
                    className={`${role.color} mb-6`}
                  />
                  <Title level={3} className="mb-3">
                    {role.title}
                  </Title>
                  <Text type="secondary" className="block mb-6">
                    {role.description}
                  </Text>
                  
                  <div className="space-y-2 text-sm text-gray-600">
                    {role.features.map((feature, index) => (
                      <div key={index}>• {feature}</div>
                    ))}
                  </div>
                </Card>
              </Col>
            ))}
          </Row>

          <div className="text-center">
            <Space direction="vertical" size="large">
              {selectedRole && (
                <Button 
                  type="primary" 
                  size="large" 
                  onClick={handleContinue}
                  icon={<ArrowRightOutlined />}
                  className="px-8 py-2 h-12 text-lg"
                >
                  다음 단계로 진행
                </Button>
              )}
              <Button 
                type="link" 
                onClick={() => navigate('/')}
              >
                뒤로 가기
              </Button>
            </Space>
          </div>
        </div>
      </div>
    </AppLayout>
  );
} 