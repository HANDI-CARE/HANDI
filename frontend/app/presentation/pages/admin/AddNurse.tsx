import React, { useState } from 'react';
import { Form, Input, Button, Card, Alert, Typography, Space, Select, DatePicker, message } from 'antd';
import { 
  UserOutlined, 
  MailOutlined, 
  PhoneOutlined, 
  IdcardOutlined,
  SaveOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { AppLayout } from '../../components/templates/AppLayout';

const { Title, Text } = Typography;
const { Option } = Select;

interface NurseFormData {
  name: string;
  email: string;
  phoneNumber: string;
  employeeId: string;
  department: string;
  licenseNumber: string;
  hireDate: any;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
}

export default function AddNurse() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (values: NurseFormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // 1초 지연으로 실제 API 호출 시뮬레이션
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 모의 데이터로 간호사 정보 저장
      const nurseData = {
        id: Date.now().toString(),
        ...values,
        hireDate: values.hireDate?.format('YYYY-MM-DD'),
        role: 'nurse',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // 로컬 스토리지에 저장 (실제로는 API 호출)
      const existingNurses = JSON.parse(localStorage.getItem('nurses') || '[]');
      existingNurses.push(nurseData);
      localStorage.setItem('nurses', JSON.stringify(existingNurses));
      
      message.success('간호사 정보가 성공적으로 등록되었습니다!');
      navigate('/admin/hospital');
    } catch (error) {
      setError('간호사 등록 중 오류가 발생했습니다.');
      message.error('간호사 등록에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/hospital');
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Title level={2} className="mb-2">간호사 등록</Title>
            <Text type="secondary">
              새로운 간호사 정보를 입력하여 시스템에 등록하세요
            </Text>
          </div>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={handleCancel}
          >
            목록으로 돌아가기
          </Button>
        </div>

        {/* Form */}
        <Card>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            size="large"
            initialValues={{
              department: '내과',
              status: 'active'
            }}
          >
            <div className="grid md:grid-cols-2 gap-6">
              {/* 기본 정보 */}
              <div className="space-y-4">
                <Title level={4}>기본 정보</Title>
                
                <Form.Item
                  name="name"
                  label="이름"
                  rules={[
                    { required: true, message: '이름을 입력해주세요' },
                    { min: 2, message: '이름은 2자 이상이어야 합니다' }
                  ]}
                >
                  <Input 
                    prefix={<UserOutlined />} 
                    placeholder="홍길동"
                  />
                </Form.Item>

                <Form.Item
                  name="email"
                  label="이메일"
                  rules={[
                    { required: true, message: '이메일을 입력해주세요' },
                    { type: 'email', message: '올바른 이메일 형식을 입력해주세요' }
                  ]}
                >
                  <Input 
                    prefix={<MailOutlined />} 
                    placeholder="nurse@hospital.com"
                  />
                </Form.Item>

                <Form.Item
                  name="phoneNumber"
                  label="연락처"
                  rules={[
                    { required: true, message: '연락처를 입력해주세요' },
                    { pattern: /^[0-9-]+$/, message: '올바른 전화번호 형식을 입력해주세요' }
                  ]}
                >
                  <Input 
                    prefix={<PhoneOutlined />} 
                    placeholder="010-1234-5678"
                  />
                </Form.Item>

                <Form.Item
                  name="employeeId"
                  label="사원번호"
                  rules={[
                    { required: true, message: '사원번호를 입력해주세요' }
                  ]}
                >
                  <Input 
                    prefix={<IdcardOutlined />} 
                    placeholder="N2024001"
                  />
                </Form.Item>
              </div>

              {/* 직무 정보 */}
              <div className="space-y-4">
                <Title level={4}>직무 정보</Title>
                
                <Form.Item
                  name="department"
                  label="부서"
                  rules={[
                    { required: true, message: '부서를 선택해주세요' }
                  ]}
                >
                  <Select placeholder="부서를 선택하세요">
                    <Option value="내과">내과</Option>
                    <Option value="외과">외과</Option>
                    <Option value="소아과">소아과</Option>
                    <Option value="산부인과">산부인과</Option>
                    <Option value="정형외과">정형외과</Option>
                    <Option value="신경과">신경과</Option>
                    <Option value="정신건강의학과">정신건강의학과</Option>
                    <Option value="응급의학과">응급의학과</Option>
                    <Option value="중환자실">중환자실</Option>
                    <Option value="수술실">수술실</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="licenseNumber"
                  label="면허번호"
                  rules={[
                    { required: true, message: '면허번호를 입력해주세요' }
                  ]}
                >
                  <Input placeholder="면허번호를 입력하세요" />
                </Form.Item>

                <Form.Item
                  name="hireDate"
                  label="입사일"
                  rules={[
                    { required: true, message: '입사일을 선택해주세요' }
                  ]}
                >
                  <DatePicker 
                    style={{ width: '100%' }}
                    placeholder="입사일을 선택하세요"
                  />
                </Form.Item>
              </div>
            </div>

            {/* 추가 정보 */}
            <div className="mt-6">
              <Title level={4}>추가 정보</Title>
              <div className="grid md:grid-cols-2 gap-6">
                <Form.Item
                  name="address"
                  label="주소"
                  rules={[
                    { required: true, message: '주소를 입력해주세요' }
                  ]}
                >
                  <Input.TextArea 
                    rows={3}
                    placeholder="상세 주소를 입력하세요"
                  />
                </Form.Item>

                <div className="space-y-4">
                  <Form.Item
                    name="emergencyContact"
                    label="비상연락처 (이름)"
                    rules={[
                      { required: true, message: '비상연락처 이름을 입력해주세요' }
                    ]}
                  >
                    <Input placeholder="비상연락처 이름" />
                  </Form.Item>

                  <Form.Item
                    name="emergencyPhone"
                    label="비상연락처 (전화번호)"
                    rules={[
                      { required: true, message: '비상연락처 전화번호를 입력해주세요' },
                      { pattern: /^[0-9-]+$/, message: '올바른 전화번호 형식을 입력해주세요' }
                    ]}
                  >
                    <Input placeholder="010-1234-5678" />
                  </Form.Item>
                </div>
              </div>
            </div>

            {/* Error Alert */}
            {error && (
              <Alert
                message="등록 실패"
                description={error}
                type="error"
                showIcon
                className="mb-4"
              />
            )}

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4 mt-8">
              <Button 
                size="large" 
                onClick={handleCancel}
              >
                취소
              </Button>
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={isLoading}
                icon={<SaveOutlined />}
                size="large"
              >
                간호사 등록
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </AppLayout>
  );
} 