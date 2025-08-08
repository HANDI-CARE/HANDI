import { LoadingOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Divider, message, Typography } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import { BASE_URL } from "~/shared/infrastructure/api/httpClient";

const { Title, Text } = Typography;

export default function SocialLogin() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleSocialLogin = async (provider: "google" | "naver" | "kakao") => {
    setIsLoading(provider);

    try {
      // OAuth 인증 URL로 리다이렉트
      const oauthUrls = {
        google: BASE_URL + "/oauth2/authorization/google",
        naver: BASE_URL + "/oauth2/authorization/naver",
        kakao: BASE_URL + "/oauth2/authorization/kakao",
      };

      // 새 창에서 OAuth 인증 페이지 열기
      const authWindow = window.open(
        oauthUrls[provider],
        "oauth",
        "width=500,height=600,scrollbars=yes,resizable=yes",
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
        "test-oauth",
        "width=500,height=600,scrollbars=yes,resizable=yes",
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
      message.error("테스트 로그인 중 오류가 발생했습니다.");
      setIsLoading(null);
    }
  };

  const checkAuthStatus = async () => {
    try {
      const { AuthService } = await import(
        "../../../features/auth/application/services/AuthService"
      );
      const user = await AuthService.getCurrentUser();

      if (user) {
        message.success("로그인이 성공했습니다!");

        // needsAdditionalInfo 확인
        if (user.needsAdditionalInfo) {
          navigate("/additional-info");
        } else {
          // 역할에 따라 대시보드로 이동
          if (user.role === "nurse") {
            navigate("/nurse/dashboard");
          } else if (user.role === "guardian") {
            navigate("/guardian/dashboard");
          } else {
            navigate("/role-selection");
          }
        }
      }
    } catch (error) {
      console.error("Auth status check failed:", error);
    }
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  const socialButtons = [
    {
      provider: "google" as const,
      icon: (
        <img src="/images/icons/google.png" alt="Google" className="w-5 h-5" />
      ),
      text: "Google로 로그인",
      color: "#4285F4",
      description: "Google 계정으로 간편하게 로그인",
    },
    {
      provider: "naver" as const,
      icon: (
        <img
          src="/images/icons/naver.png"
          alt="Naver"
          className="w-4.5 h-4.5"
        />
      ),
      text: "Naver로 로그인",
      color: "#03C75A",
      description: "Naver 계정으로 간편하게 로그인",
    },
    {
      provider: "kakao" as const,
      icon: (
        <img src="/images/icons/kakao.png" alt="Kakao" className="w-5 h-5" />
      ),
      text: "Kakao로 로그인",
      color: "#FEE500",
      description: "Kakao 계정으로 간편하게 로그인",
    },
  ];

  const testButtons = [
    {
      provider: "test-admin" as const,
      icon: <UserOutlined />,
      text: "테스트 - 관리자",
      color: "#1890ff",
      description: "관리자 계정으로 테스트 로그인",
      url: "http://mutual-crab-preferably.ngrok-free.app/mock-oauth?email=admin@admin.com",
    },
    {
      provider: "test-nurse" as const,
      icon: <UserOutlined />,
      text: "테스트 - 간호사",
      color: "#52c41a",
      description: "간호사 계정으로 테스트 로그인",
      url: "http://mutual-crab-preferably.ngrok-free.app/mock-oauth?email=nurse@test.com",
    },
    {
      provider: "test-guardian" as const,
      icon: <UserOutlined />,
      text: "테스트 - 보호자",
      color: "#fa8c16",
      description: "보호자 계정으로 테스트 로그인",
      url: "http://mutual-crab-preferably.ngrok-free.app/mock-oauth?email=guardian@test.com",
    },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "linear-gradient(to bottom, #ffffff, #b5f5ec)" }}
    >
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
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
          <Text type="secondary">빠르고 간편한 소셜 로그인으로 시작하세요</Text>
        </div>

        {/* Social Login Buttons */}
        <div className="space-y-4 mb-6">
          {socialButtons.map((button) => (
            <Button
              key={button.provider}
              size="large"
              block
              className={`h-14 flex items-center border-gray-300 relative ${
                isLoading === button.provider
                  ? "bg-gray-100 text-gray-500"
                  : "bg-white hover:bg-gray-50 text-gray-700"
              }`}
              style={{
                borderColor: "#d9d9d9",
              }}
              onClick={() => handleSocialLogin(button.provider)}
              loading={isLoading === button.provider}
              disabled={isLoading === button.provider}
            >
              {/* Icon on the left */}
              <div className="absolute left-4">
                {isLoading === button.provider ? (
                  <LoadingOutlined />
                ) : (
                  button.icon
                )}
              </div>

              {/* Text centered */}
              <div className="flex-1 flex justify-center text-base font-medium">
                {button.text}
              </div>
            </Button>
          ))}
        </div>

        {/* Divider */}
        <Divider>
          <Text type="secondary"></Text>
        </Divider>

        {/* Next Button */}
        <div className="mb-6">
          <Button
            type="text"
            size="large"
            block
            className="h-12"
            style={{
              backgroundColor: "transparent",
              border: "none",
              outline: "none",
              color: "#006d75",
              fontWeight: 600,
              boxShadow: "none",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor = "#e6fffb";
              (e.target as HTMLButtonElement).style.color = "#00838f";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.backgroundColor =
                "transparent";
              (e.target as HTMLButtonElement).style.color = "#006d75";
            }}
            onClick={() => navigate("/role-selection")}
          >
            다음으로
          </Button>
        </div>

        {/* Footer */}
        <div className="text-center">
          <Text type="secondary" className="text-sm">
            로그인함으로써{" "}
            <a href="#" className="text-cyan-600 hover:text-cyan-800">
              이용약관
            </a>
            과{" "}
            <a href="#" className="text-cyan-600 hover:text-cyan-800">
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
  );
}
