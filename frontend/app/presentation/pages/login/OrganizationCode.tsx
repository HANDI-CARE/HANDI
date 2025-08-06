import React, { useState } from 'react';
import { Form, Input, Button, Card, Alert, Typography, Space, Steps } from 'antd';
import { 
  BuildOutlined, 
  CheckCircleOutlined, 
  ExclamationCircleOutlined,
  ArrowRightOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { AppLayout } from '../../components/templates/AppLayout';

const { Title, Text } = Typography;
const { Step } = Steps;

interface OrganizationCodeForm {
  organizationCode: string;
}

export default function OrganizationCode() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isValidCode, setIsValidCode] = useState<boolean | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleSubmit = async (values: OrganizationCodeForm) => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Submitting organization code:', values.organizationCode);
      
      // 직접 기관코드 검증 로직 구현
      await new Promise(resolve => setTimeout(resolve, 1000)); // 1초 지연
      
      // 테스트용 기관코드: "TEST123", "HOSPITAL456"
      if (values.organizationCode === 'TEST123' || values.organizationCode === 'HOSPITAL456') {
        console.log('Code is valid, proceeding to next step');
        
        // 기관 정보 생성
        const organizationInfo = {
          id: '1',
          name: '테스트 병원',
          code: values.organizationCode,
          type: 'hospital',
          address: '서울시 강남구 테스트로 123',
          phone: '02-1234-5678'
        };
        
        // 기관코드와 기관 정보를 로컬 스토리지에 저장
        localStorage.setItem('organizationCode', values.organizationCode);
        localStorage.setItem('organizationInfo', JSON.stringify(organizationInfo));
        
        // 바로 추가 정보 페이지로 이동
        navigate('/additional-info');
      } else {
        console.log('Code is invalid');
        setIsValidCode(false);
        setError('유효하지 않은 기관코드입니다. 테스트용 코드: TEST123 또는 HOSPITAL456');
      }
    } catch (error) {
      console.error('Error during verification:', error);
      setIsValidCode(false);
      setError('기관코드 검증 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = () => {
    navigate('/home/additional-info');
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
        <div className="w-full max-w-md">
          {/* Header */}
          {/* <div className="text-center mb-8">
            <div className="flex justify-center items-center mb-4">
              <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
                <BuildOutlined className="text-white text-xl" />
              </div>
              <Title level={2} className="ml-3 mb-0">Handi</Title>
            </div>
            <Text type="secondary">
              소속 기관을 확인하여 서비스를 시작하세요
            </Text>
          </div> */}

          {/* Steps */}
          <div className="mb-8">
            <Steps current={currentStep === 0 ? 1 : 2} size="small">
              {steps.map((step, index) => (
                <Step
                  key={index}
                  title={step.title}
                  description={step.description}
                  icon={index === 1 && isValidCode ? <CheckCircleOutlined /> : undefined}
                />
              ))}
            </Steps>
          </div>

          {/* Main Content */}
          <Card className="shadow-lg">
            {currentStep === 0 ? (
              <div>
                <div className="text-center mb-6">
                  <Title level={4}>기관코드를 입력해주세요.</Title>
                  <Text type="secondary">
                    소속 기관에서 발급받은 고유 코드를 입력해주세요
                  </Text>
                  <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                    <Text type="secondary" className="text-sm">
                      <strong>테스트용 기관코드:</strong> TEST123 또는 HOSPITAL456
                    </Text>
                  </div>
                </div>

                <Form
                  form={form}
                  onFinish={handleSubmit}
                  layout="vertical"
                  size="large"
                >
                  <Form.Item
                    name="organizationCode"
                    label="기관코드"
                    rules={[
                      { required: true, message: '기관코드를 입력해주세요' },
                      { min: 3, message: '기관코드는 3자리 이상이어야 합니다' }
                    ]}
                  >
                    <Input
                      placeholder="기관코드 입력"
                      prefix={<BuildOutlined />}
                      maxLength={20}
                      showCount
                    />
                  </Form.Item>

                  {(isValidCode === false || error) && (
                    <Alert
                      message="잘못된 기관코드"
                      description={error || "입력하신 기관코드를 다시 확인해주세요."}
                      type="error"
                      showIcon
                      icon={<ExclamationCircleOutlined />}
                      className="mb-4"
                    />
                  )}

                  <Form.Item className="mb-0">
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={isLoading}
                      block
                      size="large"
                      icon={<ArrowRightOutlined />}
                    >
                      기관코드 확인
                    </Button>
                  </Form.Item>
                </Form>

                <div className="mt-6 text-center">
                  <Text type="secondary" className="text-sm">
                    기관코드가 없으신가요?{' '}
                    <a href="#" className="text-blue-600 hover:text-blue-800">
                      기관 관리자에게 문의
                    </a>
                  </Text>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="mb-6">
                  <CheckCircleOutlined className="text-6xl text-green-500 mb-4" />
                  <Title level={4} className="text-green-600">
                    기관코드 확인 완료!
                  </Title>
                  <Text type="secondary">
                    입력하신 기관코드가 정상적으로 확인되었습니다.
                  </Text>
                </div>

                <Space direction="vertical" className="w-full">
                  <Button
                    type="primary"
                    size="large"
                    block
                    onClick={handleContinue}
                    icon={<ArrowRightOutlined />}
                  >
                    다음 단계로 진행
                  </Button>
                  <Button
                    size="large"
                    block
                    onClick={() => {
                      setCurrentStep(0);
                      setIsValidCode(null);
                      form.resetFields();
                    }}
                  >
                    다른 기관코드 입력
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