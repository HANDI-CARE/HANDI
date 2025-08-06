import React, { useState } from 'react';
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Typography, 
  Space, 
  Steps, 
  message,
  Radio
} from 'antd';
import { 
  UserOutlined, 
  PhoneOutlined,
  HomeOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { AppLayout } from '../../components/templates/AppLayout';

const { Title, Text } = Typography;
const { Step } = Steps;

interface AdditionalInfoForm {
  name: string;
  phone: string;
  address?: string;
  role: string;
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
      
      // 백엔드 API 호출
      const { AuthService } = await import('../../../features/auth/application/services/AuthService');
      const user = await AuthService.updateAdditionalInfo({
        ...values,
        organizationCode: organizationCode || undefined
      });
      
      message.success('정보가 성공적으로 저장되었습니다!');
      setCurrentStep(1);
    } catch (error) {
      message.error('정보 저장 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = () => {
    const formValues = form.getFieldsValue();
    const selectedRole = formValues.role || 'nurse'; // 폼에서 역할 가져오기
    
    // 역할을 localStorage에 저장
    localStorage.setItem('selectedRole', selectedRole);
    
    // 역할에 따라 대시보드로 이동
    if (selectedRole === 'nurse') {
      navigate('/nurse/dashboard');
    } else if (selectedRole === 'guardian') {
      navigate('/guardian/dashboard');
    } else {
      navigate('/');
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

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-64px)] bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Steps */}
          <div className="mb-8">
            <Steps current={currentStep === 0 ? 2 : 3} size="small">
              {steps.map((step, index) => (
                <Step
                  key={index}
                  title={step.title}
                  description={step.description}
                  icon={index === 2 && currentStep === 1 ? <CheckCircleOutlined /> : undefined}
                />
              ))}
            </Steps>
          </div>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center mb-4">
              <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
                <UserOutlined className="text-white text-xl" />
              </div>
              <Title level={2} className="ml-3 mb-0">Handi</Title>
            </div>
            <Text type="secondary">
              서비스 이용을 위한 추가 정보를 입력해주세요
            </Text>
          </div>

          {/* Main Content */}
          <Card className="shadow-lg">
            {currentStep === 0 ? (
              <div>
                <div className="text-center mb-6">
                  <Title level={4}>추가 정보 입력</Title>
                  <Text type="secondary">
                    서비스 이용을 위한 기본 정보를 입력해주세요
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
                        { required: true, message: '이름을 입력해주세요' }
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
                    name="role"
                    label="역할 *"
                    rules={[
                      { required: true, message: '역할을 선택해주세요' }
                    ]}
                  >
                    <Radio.Group>
                      <Radio.Button value="nurse">간호사</Radio.Button>
                      <Radio.Button value="guardian">보호자</Radio.Button>
                    </Radio.Group>
                  </Form.Item>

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
                    대시보드로 이동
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
    </AppLayout>
  );
} 