import React from 'react';
import { 
  Button, 
  Typography, 
  Space,
  Card,
  Row,
  Col,
  Statistic,
  Divider
} from 'antd';
import { 
  HeartOutlined,
  ArrowRightOutlined,
  UserOutlined,
  TeamOutlined,
  VideoCameraOutlined,
  SafetyOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  BellOutlined,
  FileProtectOutlined,
  LineChartOutlined,
  MessageOutlined,
  CalendarOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { Header } from '../../components/templates/components/Header';
import { Link } from 'react-router';
import Footer from '../../components/templates/components/Footer';

const { Title, Paragraph, Text } = Typography;

export default function Home() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/social-login');
  };

  return (
    <div className="bg-gray-50">
      <Header />

                                  {/* Hero Section */}
       <section className="w-full">
         <div className="relative overflow-hidden">
           {/* Background Image */}
           <img 
             src="/images/Onboarding-banner.png" 
             alt="Onboarding-banner" 
             className="w-full h-full object-cover"
           />
           
           
           
                       {/* Content Overlay */}
            <div className="absolute inset-0 flex items-center">
              <div className="text-left px-12 max-w-6xl mx-auto w-full">
                               <Title level={1} className="text-4xl mb-4" style={{ fontSize: '40px', color: '#006d75' }}>
                  <span className="font-noto-sans font-semibold">ᄒᆞᆫ디</span>
                  <span className="font-pretendard font-extralight">와 함께하는<br /> 스마트한 돌봄</span>
                </Title>
                <Paragraph className="text-xl mb-8" style={{ fontSize: '20px', color: '#006d75' }}>
                  <span className="font-pretendard font-normal">케어에 몰입할 수 있게, </span>
                  <span className="font-pretendard font-bold">Handi</span>
                </Paragraph>
                
                <Button 
                    type="default" 
                    size="large" 
                    onClick={()=>{navigate('/video-call/1')}}
                    className='bg-white border-white'
                    style={{ 
                      color: '#08979c', 
                      fontFamily: 'Noto Sans', 
                      fontWeight: 600, 
                      fontSize: '14px',
                      padding: '16px 24px',
                      border: 'none',
                      outline: 'none',
                      borderRadius: '36px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                    }}
                  >
                    화상 상담 체험
                  </Button>

                               <Button 
                  type="default" 
                  size="large" 
                  onClick={handleStart}
                  className="bg-white border-white hover:bg-gray-100"
                  style={{ 
                    color: '#08979c', 
                    fontFamily: 'Noto Sans', 
                    fontWeight: 600, 
                    fontSize: '20px',
                    padding: '25px 20px',
                    height: '25px',
                    minWidth: '200px',
                    border: 'none',
                    outline: 'none',
                    position: 'fixed',
                    bottom: '30px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1000,
                    borderRadius: '25px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLButtonElement).style.border = '2px solid #13c2c2';
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLButtonElement).style.border = 'none';
                  }}
                >
                  지금 시작하기
                </Button>
             </div>
           </div>
         </div>
       </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <Title level={2} className="text-3xl font-bold text-gray-800 mb-6">
          ᄒᆞᆫ디만의 특별한 기능
          </Title>
          <Paragraph className="text-lg text-gray-600 max-w-3xl mx-auto">
            AI 기술과 따뜻한 마음으로 보호자, 요양보호사, 입소자를 연결하여 
            더욱 안전하고 체계적인 케어를 제공하는 스마트 케어 솔루션입니다.
          </Paragraph>
        </div>

        <Row gutter={[32, 32]}>
          <Col xs={24} sm={12} lg={8}>
            <Card className="text-center h-full shadow-sm hover:shadow-md transition-shadow border-0 rounded-2xl bg-white">
              <div className="p-8">
                <div className="w-20 h-20 bg-cyan-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <BellOutlined className="text-3xl text-cyan-600" />
                </div>
                <Title level={3} className="mb-4">복약 알리미</Title>
                <Text className="text-gray-600 text-base">
                  처방전 기반 자동 복약 알림으로 
                  약물 복용을 놓치지 않도록 도와드립니다
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card className="text-center h-full shadow-sm hover:shadow-md transition-shadow border-0 rounded-2xl bg-white">
              <div className="p-8">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileProtectOutlined className="text-3xl text-blue-600" />
                </div>
                <Title level={3} className="mb-4">의료문서 마스킹</Title>
                <Text className="text-gray-600 text-base">
                  의료문서의 특정 부분을 마스킹하여 
                  개인정보를 안전하게 보호합니다
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card className="text-center h-full shadow-sm hover:shadow-md transition-shadow border-0 rounded-2xl bg-white">
              <div className="p-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <LineChartOutlined className="text-3xl text-green-600" />
                </div>
                <Title level={3} className="mb-4">건강정보 추적</Title>
                <Text className="text-gray-600 text-base">
                  혈당 등 건강정보를 체계적으로 추적하여 
                  건강 상태를 실시간으로 모니터링합니다
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card className="text-center h-full shadow-sm hover:shadow-md transition-shadow border-0 rounded-2xl bg-white">
              <div className="p-8">
                <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageOutlined className="text-3xl text-purple-600" />
                </div>
                <Title level={3} className="mb-4">원격의료 상담</Title>
                <Text className="text-gray-600 text-base">
                  화상 상담을 통해 원격으로 의료 상담을 
                  받을 수 있는 서비스를 제공합니다
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card className="text-center h-full shadow-sm hover:shadow-md transition-shadow border-0 rounded-2xl bg-white">
              <div className="p-8">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CalendarOutlined className="text-3xl text-orange-600" />
                </div>
                <Title level={3} className="mb-4">스마트 일정 조율</Title>
                <Text className="text-gray-600 text-base">
                  복잡한 일정 조율을 간단하게 만들어 
                  효율적인 케어 일정을 관리합니다
                </Text>
              </div>
            </Card>
          </Col>

          <Col xs={24} sm={12} lg={8}>
            <Card className="text-center h-full shadow-sm hover:shadow-md transition-shadow border-0 rounded-2xl bg-white">
              <div className="p-8">
                <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileTextOutlined className="text-3xl text-pink-600" />
                </div>
                <Title level={3} className="mb-4">상담일지 생성</Title>
                <Text className="text-gray-600 text-base">
                  상담일지를 자동으로 생성하고 문서를 
                  공유하여 효율적인 업무를 지원합니다
                </Text>
              </div>
            </Card>
          </Col>
        </Row>
      </section>

      {/* Dashboard Section */}
      <section className="max-w-6xl mx-auto px-8 py-20">
        <div className="flex items-center justify-between mb-16">
          <div className="flex-1 pr-12">
            <Title level={2} className="text-3xl font-bold text-gray-800 mb-6">
              대시보드 확인
            </Title>
            <Paragraph className="text-lg text-gray-600">
              타이포그래피와 디자인 시스템을 활용하여 일관된 사용자 경험을 제공합니다.
            </Paragraph>
          </div>
          <div className="flex-1">
            <img 
              src="/images/mockup01.png" 
              alt="Dashboard Mockup" 
              className="w-full h-auto shadow-lg rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* Health Monitoring Section */}
      <section className="max-w-6xl mx-auto px-8 py-20">
        <div className="flex items-center justify-between mb-16">
          <div className="flex-1">
            <img 
              src="/images/mockup01.png" 
              alt="Health Monitoring Mockup" 
              className="w-full h-auto shadow-lg rounded-2xl"
            />
          </div>
          <div className="flex-1 pl-12">
            <Title level={2} className="text-3xl font-bold text-gray-800 mb-6">
              건강 모니터링
            </Title>
            <Paragraph className="text-lg text-gray-600">
              타이포그래피와 디자인 시스템을 활용하여 일관된 사용자 경험을 제공합니다.
            </Paragraph>
          </div>
        </div>
      </section>

      {/* Schedule Matching Section */}
      <section className="max-w-6xl mx-auto px-8 py-20">
        <div className="flex items-center justify-between mb-16">
          <div className="flex-1 pr-12">
            <Title level={2} className="text-3xl font-bold text-gray-800 mb-6">
              자동 일정 매칭
            </Title>
            <Paragraph className="text-lg text-gray-600">
              타이포그래피와 디자인 시스템을 활용하여 일관된 사용자 경험을 제공합니다.
            </Paragraph>
          </div>
          <div className="flex-1">
            <img 
              src="/images/mockup01.png" 
              alt="Schedule Matching Mockup" 
              className="w-full h-auto shadow-lg rounded-2xl"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
} 