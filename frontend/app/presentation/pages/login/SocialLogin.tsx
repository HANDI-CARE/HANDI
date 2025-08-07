import React, { useState } from 'react';
import { Button, Card, Typography, Divider, Alert, message } from 'antd';
import { 
  GoogleOutlined, 
  MessageOutlined, 
  WechatOutlined,
  LoadingOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { AppLayout } from '../../components/templates/AppLayout';
import { BASE_URL } from '~/shared/infrastructure/api/httpClient';

const { Title, Text } = Typography;

export default function SocialLogin() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleSocialLogin = async (provider: 'google' | 'naver' | 'kakao') => {
    setIsLoading(provider);

    try {
      // OAuth 인증 URL로 리다이렉트
      const oauthUrls = {
        google: BASE_URL+'/oauth2/authorization/google',
        naver: BASE_URL+'/oauth2/authorization/naver',
        kakao: BASE_URL+'/oauth2/authorization/kakao'
      };

      // 새 창에서 OAuth 인증 페이지 열기
      const authWindow = window.open(
        oauthUrls[provider],
        'oauth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // 인증 완료 후 콜백 처리
      const checkAuthResult = setInterval(() => {
        if (authWindow?.closed) {
          clearInterval(checkAuthResult);
          setIsLoading(null);
          
          // 인증 결과 확인
          checkAuthStatus();
        }
      }, 1000);

    } catch (error) {
      message.error(`${provider} 로그인 중 오류가 발생했습니다.`);
      setIsLoading(null);
    }
  };

  const handleTestLogin = async (testButton: (typeof testButtons)[0]) => {
    setIsLoading(testButton.provider);

    try {
      // 새 창에서 테스트 OAuth URL 열기
      const authWindow = window.open(
        testButton.url,
        'test-oauth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // 인증 완료 후 콜백 처리
      const checkAuthResult = setInterval(() => {
        if (authWindow?.closed) {
          clearInterval(checkAuthResult);
          setIsLoading(null);
          
          // 인증 결과 확인
          checkAuthStatus();
        }
      }, 1000);

    } catch (error) {
      message.error('테스트 로그인 중 오류가 발생했습니다.');
      setIsLoading(null);
    }
  };

  const checkAuthStatus = async () => {
    try {
      const { AuthService } = await import('../../../features/auth/application/services/AuthService');
      const user = await AuthService.getCurrentUser();
      
      if (user) {
        message.success('로그인이 성공했습니다!');
        
        // needsAdditionalInfo 확인
        if (user.needsAdditionalInfo) {
          navigate('/additional-info');
        } else {
          // 역할에 따라 대시보드로 이동
          if (user.role === 'nurse') {
            navigate('/nurse/dashboard');
          } else if (user.role === 'guardian') {
            navigate('/guardian/dashboard');
          } else {
            navigate('/role-selection');
          }
        }
      }
    } catch (error) {
      console.error('Auth status check failed:', error);
    }
  };

  const socialButtons = [
    {
      provider: 'google' as const,
      icon: <GoogleOutlined />,
      text: 'Google로 로그인',
      color: '#4285F4',
      description: 'Google 계정으로 간편하게 로그인'
    },
    {
      provider: 'naver' as const,
      icon: <MessageOutlined />,
      text: 'Naver로 로그인',
      color: '#03C75A',
      description: 'Naver 계정으로 간편하게 로그인'
    },
    {
      provider: 'kakao' as const,
      icon: <WechatOutlined />,
      text: 'Kakao로 로그인',
      color: '#FEE500',
      description: 'Kakao 계정으로 간편하게 로그인'
    }
  ];

  const testButtons = [
    {
      provider: 'test-admin' as const,
      icon: <UserOutlined />,
      text: '테스트 - 관리자',
      color: '#1890ff',
      description: '관리자 계정으로 테스트 로그인',
      url: 'http://mutual-crab-preferably.ngrok-free.app/mock-oauth?email=admin@admin.com'
    },
    {
      provider: 'test-nurse' as const,
      icon: <UserOutlined />,
      text: '테스트 - 간호사',
      color: '#52c41a',
      description: '간호사 계정으로 테스트 로그인',
      url: 'http://mutual-crab-preferably.ngrok-free.app/mock-oauth?email=nurse@test.com'
    },
    {
      provider: 'test-guardian' as const,
      icon: <UserOutlined />,
      text: '테스트 - 보호자',
      color: '#fa8c16',
      description: '보호자 계정으로 테스트 로그인',
      url: 'http://mutual-crab-preferably.ngrok-free.app/mock-oauth?email=guardian@test.com'
    }
  ];

  return (
    <AppLayout>
      <div className="min-h-[calc(100vh-80px)] bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Title */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center mb-4">
              <div className="w-12 h-12 bg-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xl font-bold">H</span>
              </div>
              <Title level={2} className="ml-3 mb-0 text-cyan-600">Handi</Title>
            </div>
            <Title level={3} className="mb-2">
              환영합니다!
            </Title>
            <Text type="secondary" className="text-lg">
              소셜 로그인을 통해 빠르게 시작하세요
            </Text>
          </div>

          {/* Main Content */}
          <Card className="shadow-lg">
            <div className="space-y-4">
              {socialButtons.map((button) => (
                <Button
                  key={button.provider}
                  size="large"
                  block
                  className="h-14 flex items-center justify-center gap-3 text-base font-medium"
                  style={{
                    borderColor: button.color,
                    color: button.provider === 'kakao' ? '#000' : '#fff',
                    backgroundColor: button.color,
                  }}
                  onClick={() => handleSocialLogin(button.provider)}
                  loading={isLoading === button.provider}
                  disabled={isLoading !== null}
                  icon={isLoading === button.provider ? <LoadingOutlined /> : button.icon}
                >
                  {button.text}
                </Button>
              ))}
            </div>

            {/* <Divider>
              <Text type="secondary">테스트 로그인</Text>
            </Divider>

            <div className="space-y-4">
              {testButtons.map((button) => (
                <Button
                  key={button.provider}
                  size="large"
                  block
                  className="h-14 flex items-center justify-center gap-3 text-base font-medium"
                  style={{
                    borderColor: '#d9d9d9',
                    color: '#000',
                    backgroundColor: '#fff',
                  }}
                  onClick={() => handleTestLogin(button)}
                  loading={isLoading === button.provider}
                  disabled={isLoading !== null}
                  icon={isLoading === button.provider ? <LoadingOutlined /> : button.icon}
                >
                  {button.text}
                </Button>
              ))}
            </div> */}

            {/* <Button
              type="default"
              size="large"
              block
              onClick={() => navigate('/login')}
              disabled={isLoading !== null}
            >
              이메일로 로그인
            </Button> */}
            <Divider>
              <Text type="secondary">소셜 로그인</Text>
            </Divider>

            {/* Info Section */}
          <div className="text-center">
              <div className="space-y-2 text-sm text-gray-600">
                <p>• 빠르고 간편한 회원가입</p>
                <p>• 안전한 인증 시스템</p>
                <p>• 개인정보 보호</p>
                <p>• 기존 계정 활용</p>
              </div>
            </div>
          </Card>

          {/* Next Button */}
          <div className="mt-6">
            <Button
              type="default"
              size="large"
              block
              className="h-12 bg-white border-gray-300 hover:bg-gray-50 text-gray-700 font-medium"
              onClick={() => navigate('/role-selection')}
              disabled={isLoading !== null}
            >
              다음으로
            </Button>
          </div>

          {/* Footer */}
          <div className="text-center mt-8">
            <Text type="secondary" className="text-sm">
              로그인함으로써{' '}
              <a href="#" className="text-blue-600 hover:text-blue-800">
                이용약관
              </a>
              과{' '}
              <a href="#" className="text-blue-600 hover:text-blue-800">
                개인정보처리방침
              </a>
              에 동의합니다.
            </Text>
            <br />
            <Text type="secondary" className="text-sm">
              © 2025 Handi. 모든 권리 보유.
            </Text>
          </div>
        </div>
      </div>
    </AppLayout>
  );
} 