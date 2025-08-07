import React from 'react';
import { 
  Button, 
  Typography, 
  Avatar,
  Space
} from 'antd';
import { 
  HeartOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { Header } from '../../components/templates/components/Header';
import { Link } from 'react-router';

const { Title, Paragraph } = Typography;

export default function Home() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/social-login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-16">
        <div className="text-center">
          <div className="mb-12">
            <Avatar 
              size={120} 
              icon={<HeartOutlined />} 
              className="bg-teal-500 mb-8"
            />
            <Title level={1} className="mb-6">
              환자 케어의 새로운 시작,<br />
              <span className="text-teal-500">Handi</span>
            </Title>
            <Paragraph className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              환자 케어 관리를 더 쉽고 체계적으로.<br />
              간호사와 보호자가 함께 사용하는 통합 헬스케어 플랫폼
            </Paragraph>
          </div>
          
          <Space direction="vertical" size="large">
            <Button 
              type="primary" 
              size="large" 
              onClick={handleStart}
              icon={<ArrowRightOutlined />}
              className="px-8 py-2 h-12 text-lg"
            >
              시작하기
            </Button>
            <Button 
              type="link" 
              onClick={() => navigate('/login')}
            >
              이미 계정이 있으신가요? 로그인하기
            </Button>
          </Space>
          <Link to="/videochat">
            <Button size="large">화상 페이지</Button>
          </Link>
        </div>
      </main>
    </div>
  );
} 