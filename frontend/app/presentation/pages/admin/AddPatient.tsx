import React, { useState } from 'react';
import { Form, Input, Button, Card, Alert, Typography, Space, Select, DatePicker, message, InputNumber } from 'antd';
import { 
  UserOutlined, 
  PhoneOutlined, 
  IdcardOutlined,
  SaveOutlined,
  ArrowLeftOutlined,
  HeartOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { AppLayout } from '../../components/templates/AppLayout';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface PatientFormData {
  name: string;
  gender: 'male' | 'female';
  age: number;
  phoneNumber: string;
  address: string;
  emergencyContact: string;
  emergencyPhone: string;
  medicalHistory: string;
  allergies: string;
  currentMedications: string;
  insuranceNumber: string;
  admissionDate: any;
  assignedNurseId?: string;
}

export default function AddPatient() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 모의 간호사 데이터 (실제로는 API에서 가져옴)
  const mockNurses = [
    { id: '1', name: '김간호', department: '내과' },
    { id: '2', name: '이간호', department: '외과' },
    { id: '3', name: '박간호', department: '소아과' },
  ];

  const handleSubmit = async (values: PatientFormData) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // 1초 지연으로 실제 API 호출 시뮬레이션
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 모의 데이터로 환자 정보 저장
      const patientData = {
        id: Date.now().toString(),
        ...values,
        admissionDate: values.admissionDate?.format('YYYY-MM-DD'),
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      // 로컬 스토리지에 저장 (실제로는 API 호출)
      const existingPatients = JSON.parse(localStorage.getItem('patients') || '[]');
      existingPatients.push(patientData);
      localStorage.setItem('patients', JSON.stringify(existingPatients));
      
      message.success('환자 정보가 성공적으로 등록되었습니다!');
      navigate('/admin/hospital');
    } catch (error) {
      setError('환자 등록 중 오류가 발생했습니다.');
      message.error('환자 등록에 실패했습니다.');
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
            <Title level={2} className="mb-2">환자 등록</Title>
            <Text type="secondary">
              새로운 환자 정보를 입력하여 시스템에 등록하세요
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
          >
            <div className="grid md:grid-cols-2 gap-6">
              {/* 기본 정보 */}
              <div className="space-y-4">
                <Title level={4}>기본 정보</Title>
                
                <Form.Item
                  name="name"
                  label="환자명"
                  rules={[
                    { required: true, message: '환자명을 입력해주세요' },
                    { min: 2, message: '환자명은 2자 이상이어야 합니다' }
                  ]}
                >
                  <Input 
                    prefix={<UserOutlined />} 
                    placeholder="홍길동"
                  />
                </Form.Item>

                <Form.Item
                  name="gender"
                  label="성별"
                  rules={[
                    { required: true, message: '성별을 선택해주세요' }
                  ]}
                >
                  <Select placeholder="성별을 선택하세요">
                    <Option value="male">남성</Option>
                    <Option value="female">여성</Option>
                  </Select>
                </Form.Item>

                <Form.Item
                  name="age"
                  label="나이"
                  rules={[
                    { required: true, message: '나이를 입력해주세요' },
                    { type: 'number', min: 0, max: 150, message: '올바른 나이를 입력해주세요' }
                  ]}
                >
                  <InputNumber 
                    style={{ width: '100%' }}
                    placeholder="나이"
                    min={0}
                    max={150}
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
                  name="insuranceNumber"
                  label="보험번호"
                  rules={[
                    { required: true, message: '보험번호를 입력해주세요' }
                  ]}
                >
                  <Input 
                    prefix={<IdcardOutlined />} 
                    placeholder="보험번호를 입력하세요"
                  />
                </Form.Item>
              </div>

              {/* 의료 정보 */}
              <div className="space-y-4">
                <Title level={4}>의료 정보</Title>
                
                <Form.Item
                  name="admissionDate"
                  label="입원일"
                  rules={[
                    { required: true, message: '입원일을 선택해주세요' }
                  ]}
                >
                  <DatePicker 
                    style={{ width: '100%' }}
                    placeholder="입원일을 선택하세요"
                  />
                </Form.Item>

                <Form.Item
                  name="assignedNurseId"
                  label="담당 간호사"
                >
                  <Select placeholder="담당 간호사를 선택하세요" allowClear>
                    {mockNurses.map(nurse => (
                      <Option key={nurse.id} value={nurse.id}>
                        {nurse.name} ({nurse.department})
                      </Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item
                  name="medicalHistory"
                  label="과거 병력"
                >
                  <TextArea 
                    rows={3}
                    placeholder="과거 병력을 입력하세요"
                  />
                </Form.Item>

                <Form.Item
                  name="allergies"
                  label="알레르기"
                >
                  <TextArea 
                    rows={2}
                    placeholder="알레르기가 있다면 입력하세요"
                  />
                </Form.Item>

                <Form.Item
                  name="currentMedications"
                  label="현재 복용 중인 약물"
                >
                  <TextArea 
                    rows={2}
                    placeholder="현재 복용 중인 약물을 입력하세요"
                  />
                </Form.Item>
              </div>
            </div>

            {/* 주소 및 비상연락처 */}
            <div className="mt-6">
              <Title level={4}>주소 및 비상연락처</Title>
              <div className="grid md:grid-cols-2 gap-6">
                <Form.Item
                  name="address"
                  label="주소"
                  rules={[
                    { required: true, message: '주소를 입력해주세요' }
                  ]}
                >
                  <TextArea 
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
                환자 등록
              </Button>
            </div>
          </Form>
        </Card>
      </div>
    </AppLayout>
  );
} 