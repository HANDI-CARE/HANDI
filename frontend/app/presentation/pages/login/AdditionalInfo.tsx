import { Button, Form, Input, message, Modal } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import { useState } from "react";
import { useNavigate } from "react-router";

interface AdditionalInfoForm {
  name: string;
  phone: string;
}

export default function AdditionalInfo() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const handleSubmit = async (values: AdditionalInfoForm) => {
    setIsLoading(true);

    try {
      const organizationCode = localStorage.getItem("organizationCode");
      const selectedRole = localStorage.getItem("selectedRole") || "nurse";

      // 로컬 스토리지에 추가 정보 저장
      localStorage.setItem(
        "additionalInfo",
        JSON.stringify({
          ...values,
          role: selectedRole,
          organizationCode: organizationCode || undefined,
          completedAt: new Date().toISOString(),
        }),
      );

      message.success("정보가 성공적으로 저장되었습니다!");
      
      // 성공 모달 표시
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Error saving additional info:", error);
      message.error("정보 저장 중 오류가 발생했습니다.");
      // 에러가 발생해도 대시보드로 이동
      navigate("/nurse/dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuccessConfirm = () => {
    setShowSuccessModal(false);
    // 바로 근로자 대시보드로 이동
    navigate("/nurse/dashboard");
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <>
      <div 
        className="min-h-screen flex items-center justify-center" 
        style={{ background: "linear-gradient(to bottom, #ffffff, #E4F2F2)" }}
      >
        {/* 중앙 흰색 카드 */}
        <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm mx-4">
          {/* 로고와 제목 */}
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
            <p className="text-gray-600 text-sm">필수 정보를 입력해주세요.</p>
          </div>

          {/* 입력 폼 */}
          <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
            size="large"
            className="mb-8"
          >
            <Form.Item
              name="name"
              label={
                <span>
                  이름
                </span>
              }
              rules={[
                { required: true, message: "이름을 입력해주세요" },
              ]}
            >
              <Input 
                placeholder="홍길동" 
                className="h-12 rounded-lg"
              />
            </Form.Item>

            <Form.Item
              name="phone"
              label={
                <span>
                  전화번호
                </span>
              }
              rules={[
                { required: true, message: "전화번호를 입력해주세요" },
                {
                  pattern: /^[0-9-]+$/,
                  message: "올바른 전화번호를 입력해주세요",
                },
              ]}
            >
              <Input 
                placeholder="01012345555" 
                className="h-12 rounded-lg"
              />
            </Form.Item>

            <Form.Item className="mb-0">
              <Button
                type="primary"
                htmlType="submit"
                loading={isLoading}
                block
                size="large"
                className="h-12 rounded-lg bg-cyan-600 border-cyan-600 hover:bg-cyan-700 hover:border-cyan-700"
              >
                계속
              </Button>
            </Form.Item>
          </Form>

          {/* 하단 저작권 정보 */}
          <div className="text-center text-xs text-gray-500 space-y-1">
            <p>© 2025 Handi, All Right reserved</p>
            <p>
              <a href="#" className="hover:text-gray-700">Terms of Use</a>
              {" · "}
              <a href="#" className="hover:text-gray-700">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>

      {/* 회원가입 완료 성공 모달 */}
      <Modal
        open={showSuccessModal}
        footer={null}
        closable={false}
        maskClosable={false}
        width={400}
        centered
        className="success-modal"
      >
        <div className="text-center py-8">
          {/* 체크마크 아이콘 */}
          <div className="mb-6">
            <div 
              className="w-20 h-20 mx-auto rounded-full flex items-center justify-center"
              style={{ backgroundColor: "#f0f8ff" }}
            >
              <CheckCircleOutlined 
                className="text-4xl"
                style={{ color: "#1890ff" }}
              />
            </div>
          </div>

          {/* 성공 메시지 */}
          <h2 className="text-xl font-semibold text-gray-800 mb-3">
            회원가입이 완료되었습니다!
          </h2>
          
          {/* 안내 문구 */}
          <p className="text-gray-600 text-sm mb-8">
            Handi의 서비스를 편하게 이용해보세요.
          </p>

          {/* 확인 버튼 */}
          <Button
            type="primary"
            size="large"
            block
            onClick={handleSuccessConfirm}
            className="h-12 rounded-lg bg-cyan-600 border-cyan-600 hover:bg-cyan-700 hover:border-cyan-700"
          >
            확인
          </Button>
        </div>
      </Modal>
    </>
  );
}
