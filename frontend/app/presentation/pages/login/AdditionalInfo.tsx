import React, { useState } from 'react';
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Typography, 
  Space, 
  message
} from 'antd';
import { 
  UserOutlined, 
  PhoneOutlined,
  HomeOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { LoginSteps } from '../../components/atoms/LoginSteps';

const { Title, Text } = Typography;

interface AdditionalInfoForm {
  name: string;
  phone: string;
  address?: string;
}

export default function AdditionalInfo() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const handleSubmit = async (values: AdditionalInfoForm) => {
    setIsLoading(true);
    
    try {
      const organizationCode = localStorage.getItem('organizationCode');
      const selectedRole = localStorage.getItem('selectedRole') || 'nurse';
      
      // 로컬 스토리지에 추가 정보 저장
      localStorage.setItem('additionalInfo', JSON.stringify({
        ...values,
        role: selectedRole,
        organizationCode: organizationCode || undefined,
        completedAt: new Date().toISOString()
      }));
      
      message.success('정보가 성공적으로 저장되었습니다!');
      
      console.log('Navigating to nurse dashboard...');
      // 바로 근로자 대시보드로 이동
      navigate('/nurse/dashboard');
      
    } catch (error) {
      console.error('Error saving additional info:', error);
      message.error('정보 저장 중 오류가 발생했습니다.');
      // 에러가 발생해도 대시보드로 이동
      navigate('/nurse/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = () => {
    navigate('/nurse/dashboard');
  };

  const handleGuardianDashboard = () => {
    navigate('/guardian/dashboard');
  };

  const handleLogoClick = () => {
    navigate('/');
  };



  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(to bottom, #ffffff, #b5f5ec)' }}>
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div 
            className="flex justify-center items-center mb-4 cursor-pointer"
            onClick={handleLogoClick}
          >
            <img 
              src="/images/handi-logo.png" 
              alt="Handi Logo" 
              className="h-12 w-auto"
            />
          </div>
          <Text type="secondary">
            추가 정보를 입력하여 서비스를 완료하세요
          </Text>
        </div>

        {/* Steps */}
        <div className="mb-8">
          <LoginSteps
            current={currentStep === 0 ? 2 : 3}
            size="small"
          />
        </div>

        {/* Main Content */}
        <Card className="shadow-lg">
          {currentStep === 0 ? (
            <div>
              <div className="text-center mb-6">
                <Title level={4}>추가 정보를 입력해주세요</Title>
                <Text type="secondary">
                  서비스 이용을 위해 필요한 정보를 입력해주세요
                </Text>
              </div>

              <Form
                form={form}
                onFinish={handleSubmit}
                layout="vertical"
                size="large"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Form.Item
                    name="name"
                    label="이름 *"
                    rules={[
                      { required: true, message: '이름을 입력해주세요' },
                      { min: 2, message: '이름은 2자리 이상이어야 합니다' }
                    ]}
                  >
                    <Input
                      placeholder="홍길동"
                      prefix={<UserOutlined />}
                    />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    label="핸드폰 번호 *"
                    rules={[
                      { required: true, message: '핸드폰 번호를 입력해주세요' },
                      { pattern: /^[0-9-]+$/, message: '올바른 핸드폰 번호를 입력해주세요' }
                    ]}
                  >
                    <Input
                      placeholder="010-1234-5678"
                      prefix={<PhoneOutlined />}
                    />
                  </Form.Item>
                </div>

                <Form.Item
                  name="address"
                  label="주소 (선택)"
                >
                  <Input
                    placeholder="서울시 강남구 테헤란로 123"
                    prefix={<HomeOutlined />}
                  />
                </Form.Item>

                <Form.Item className="mb-0">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={isLoading}
                    block
                    size="large"
                    icon={<ArrowRightOutlined />}
                  >
                    완료
                  </Button>
                </Form.Item>
              </Form>
            </div>
          ) : (
            <div className="text-center">
              <div className="mb-6">
                <CheckCircleOutlined className="text-6xl text-green-500 mb-4" />
                <Title level={4} className="text-green-600">
                  정보 입력 완료!
                </Title>
                <Text type="secondary">
                  모든 정보가 성공적으로 저장되었습니다. 이제 Handi 서비스를 이용하실 수 있습니다.
                </Text>
              </div>

              <Space direction="vertical" className="w-full">
                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleComplete}
                  icon={<ArrowRightOutlined />}
                >
                  간호사 대시보드로 이동
                </Button>
                <Button
                  type="default"
                  size="large"
                  block
                  onClick={handleGuardianDashboard}
                  className="bg-white border-gray-300 hover:bg-gray-50"
                >
                  보호자 대시보드로 이동
                </Button>
                <Button
                  size="large"
                  block
                  onClick={() => {
                    setCurrentStep(0);
                    form.resetFields();
                  }}
                >
                  정보 다시 입력
                </Button>
              </Space>
            </div>
          )}
        </Card>

        {/* Footer */}
        <div className="text-center mt-8">
          <Text type="secondary" className="text-sm">
            © 2024 Handi. 모든 권리 보유.
          </Text>
        </div>
      </div>
    </div>
  );
} 