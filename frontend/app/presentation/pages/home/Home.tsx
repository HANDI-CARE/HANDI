import { Button, Typography } from "antd";
import { useNavigate } from "react-router";
import Footer from "../../components/templates/components/Footer";
import { Header } from "../../components/templates/components/Header";

const { Title, Paragraph, Text } = Typography;

export default function Home() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/login", {
      state: { previousLocation: location.pathname },
    });
  };

  return (
    <div
      className="bg-gray-50"
      style={{ ["--responsiveBase" as any]: "clamp(16px, 5vw, 48px)" }}
    >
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
          <div className="absolute inset-0 pointer-events-none" />

          {/* Content Overlay */}
          <div className="absolute inset-0 flex items-center">
            <div
              className="text-left px-6 md:px-12 max-w-6xl mx-auto w-full"
              style={{ ["--heroSize" as any]: "var(--responsiveBase)" }}
            >
              <Title
                level={1}
                className="text-3xl md:text-5xl mb-4"
                style={{ color: "#006D75", fontSize: "var(--heroSize)" }}
              >
                <span
                  className="font-noto-sans font-semibold"
                  style={{ fontSize: "inherit" }}
                >
                  ᄒᆞᆫ디
                </span>
                <span
                  className="font-pretendard font-extralight"
                  style={{ fontSize: "inherit" }}
                >
                  와 함께하는
                  <br /> 스마트한 돌봄
                </span>
              </Title>
              <Paragraph
                className="text-base md:text-xl mb-6 md:mb-8"
                style={{
                  color: "#006D75",
                  fontSize: "calc(var(--heroSize) * 0.5)",
                }}
              >
                <span
                  className="font-pretendard font-normal"
                  style={{ fontSize: "inherit" }}
                >
                  케어에 몰입할 수 있게,
                </span>
                <span
                  className="font-pretendard font-bold"
                  style={{ fontSize: "inherit" }}
                >
                  {" "}
                  Handi
                </span>
              </Paragraph>

              <Button
                type="default"
                size="large"
                onClick={handleStart}
                className="hidden sm:inline-flex bg-white border-transparent transition-colors duration-200 hover:bg-teal-50"
                style={{
                  color: "#08979c",
                  fontFamily: "Noto Sans",
                  fontWeight: 600,
                  fontSize: "clamp(14px, 4.5vw, 20px)",
                  padding: "20px 20px",
                  height: "25px",
                  minWidth: "200px",
                  border: "none",
                  outline: "none",
                  position: "fixed",
                  bottom: "30px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 1000,
                  borderRadius: "25px",
                  boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                }}
              >
                지금 시작하기
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full" style={{ backgroundColor: "#FFFFFF" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-20">
          <div className="text-center mb-12 md:mb-16">
            <Title
              level={2}
              className="text-2xl md:text-3xl font-bold text-gray-800 mb-6"
              style={{
                color: "#006D75",
                fontSize: "calc(var(--responsiveBase) * 0.8)",
              }}
            >
              ᄒᆞᆫ디만의 특별한 기능
            </Title>
            <Paragraph
              className="text-base md:text-lg text-gray-600 max-w-3xl mx-auto"
              style={{ fontSize: "clamp(12px, 3vw, 16px)" }}
            >
              <strong>
                <span style={{ fontSize: "inherit" }}>
                  보호자와 근로자, 입소자를 하나로 연결하는 스마트 케어 솔루션
                </span>
              </strong>
              <br />
              <span style={{ fontSize: "inherit" }}>
                AI 기술, 따뜻한 마음이 만나 더 편리하고 체계적인 돌봄을
                제공합니다.
              </span>
            </Paragraph>
          </div>

          <style>{`
            @media (min-width: 820px) and (max-width: 1023.98px) {
              .features-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
            }
            @media (max-width: 499.98px) {
              .features-grid { grid-template-columns: repeat(1, minmax(0, 1fr)); }
            }
            @media (min-width: 500px) and (max-width: 819.98px) {
              .features-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
            }
          `}</style>

          <div className="features-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 sm:gap-x-8 md:gap-x-16 gap-y-8 sm:gap-y-12 md:gap-y-20">
            {/* 복약 알리미 */}
            <div
              className="flex flex-col items-center text-center mx-auto"
              style={{ width: "clamp(9rem, 22vw, 18rem)" }}
            >
              <div
                className="rounded-2xl flex items-center justify-center mb-3 md:mb-4 bg-gray-100"
                style={{
                  width: "clamp(6rem, 12vw, 10rem)",
                  height: "clamp(4.5rem, 8.5vw, 8rem)",
                  boxShadow: "inset 0 4px 6px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src="/images/Green pill box.png"
                  alt="복약 알리미"
                  className="object-contain"
                  style={{
                    width: "clamp(3.2rem, 6.5vw, 7.5rem)",
                    height: "auto",
                  }}
                />
              </div>
              <h3
                className="text-lg sm:text-xl md:text-2xl font-bold mb-1 md:mb-2"
                style={{
                  color: "#006D75",
                  fontSize: "clamp(14px, 4vw, 22px)",
                }}
              >
                복약 알리미
              </h3>
              <p
                className="text-sm md:text-base text-gray-600 leading-5 md:leading-6"
                style={{ fontSize: "clamp(9px, 2.8vw, 15px)" }}
              >
                <strong>처방전으로 약품 자동 등록</strong>
                <br />
                환자별 일일 복약 일정을 체크하고, 알림을 받을 수 있습니다.
              </p>
            </div>

            {/* 의료문서 마스킹 */}
            <div
              className="flex flex-col items-center text-center mx-auto"
              style={{ width: "clamp(9rem, 22vw, 18rem)" }}
            >
              <div
                className="rounded-2xl flex items-center justify-center mb-3 md:mb-4 bg-gray-100"
                style={{
                  width: "clamp(6rem, 12vw, 10rem)",
                  height: "clamp(4.5rem, 8.5vw, 8rem)",
                  boxShadow: "inset 0 4px 6px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src="/images/secure document.png"
                  alt="의료문서 마스킹"
                  className="object-contain"
                  style={{
                    width: "clamp(3.2rem, 6.5vw, 7.5rem)",
                    height: "auto",
                  }}
                />
              </div>
              <h3
                className="text-lg sm:text-xl md:text-2xl font-bold mb-1 md:mb-2"
                style={{
                  color: "#006D75",
                  fontSize: "clamp(14px, 4vw, 22px)",
                }}
              >
                의료문서 마스킹
              </h3>
              <p
                className="text-sm md:text-base text-gray-600 leading-5 md:leading-6"
                style={{ fontSize: "clamp(9px, 2.8vw, 15px)" }}
              >
                <strong>원하는 부분 선택해 마스킹</strong>
                <br />
                의료 문서에서 개인정보를 마스킹 처리해 보관할 수 있습니다.
              </p>
            </div>

            {/* 건강정보 추적 */}
            <div
              className="flex flex-col items-center text-center mx-auto"
              style={{ width: "clamp(9rem, 22vw, 18rem)" }}
            >
              <div
                className="rounded-2xl flex items-center justify-center mb-3 md:mb-4 bg-gray-100"
                style={{
                  width: "clamp(6rem, 12vw, 10rem)",
                  height: "clamp(4.5rem, 8.5vw, 8rem)",
                  boxShadow: "inset 0 4px 6px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src="/images/documents with diagram and pen.png"
                  alt="건강정보 추적"
                  className="object-contain"
                  style={{
                    width: "clamp(3.2rem, 6.5vw, 7.5rem)",
                    height: "auto",
                  }}
                />
              </div>
              <h3
                className="text-lg sm:text-xl md:text-2xl font-bold mb-1 md:mb-2"
                style={{
                  color: "#006D75",
                  fontSize: "clamp(14px, 4vw, 22px)",
                }}
              >
                건강정보 추적
              </h3>
              <p
                className="text-sm md:text-base text-gray-600 leading-5 md:leading-6"
                style={{ fontSize: "clamp(9px, 2.8vw, 15px)" }}
              >
                <strong>수기 기록은 이제 안녕!</strong>
                <br />
                혈압, 혈당, 체온의 차트 확인 및 실시간 건강 모니터링이
                가능합니다.
              </p>
            </div>

            {/* 원격 의료 상담 */}
            <div
              className="flex flex-col items-center text-center mx-auto"
              style={{ width: "clamp(9rem, 22vw, 18rem)" }}
            >
              <div
                className="rounded-2xl flex items-center justify-center mb-3 md:mb-4 bg-gray-100"
                style={{
                  width: "clamp(6rem, 12vw, 10rem)",
                  height: "clamp(4.5rem, 8.5vw, 8rem)",
                  boxShadow: "inset 0 4px 6px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src="/images/two speech bubbles.png"
                  alt="원격 의료 상담"
                  className="object-contain"
                  style={{
                    width: "clamp(3.2rem, 6.5vw, 7.5rem)",
                    height: "auto",
                  }}
                />
              </div>
              <h3
                className="text-lg sm:text-xl md:text-2xl font-bold mb-1 md:mb-2"
                style={{
                  color: "#006D75",
                  fontSize: "clamp(14px, 4vw, 22px)",
                }}
              >
                원격 의료 상담
              </h3>
              <p
                className="text-sm md:text-base text-gray-600 leading-5 md:leading-6"
                style={{ fontSize: "clamp(9px, 2.8vw, 15px)" }}
              >
                <strong>떨어져 사는 보호자분들에게</strong>
                <br />
                멀리 사는 보호자도 원격으로 병원 상담에 참가할 수 있습니다.
              </p>
            </div>

            {/* 스마트 일정 조율 */}
            <div
              className="flex flex-col items-center text-center mx-auto"
              style={{ width: "clamp(9rem, 22vw, 18rem)" }}
            >
              <div
                className="rounded-2xl flex items-center justify-center mb-3 md:mb-4 bg-gray-100"
                style={{
                  width: "clamp(6rem, 12vw, 10rem)",
                  height: "clamp(4.5rem, 8.5vw, 8rem)",
                  boxShadow: "inset 0 4px 6px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src="/images/calendar with notes and reminders.png"
                  alt="스마트 일정 조율"
                  className="object-contain"
                  style={{
                    width: "clamp(3.2rem, 6.5vw, 7.5rem)",
                    height: "auto",
                  }}
                />
              </div>
              <h3
                className="text-lg sm:text-xl md:text-2xl font-bold mb-1 md:mb-2"
                style={{
                  color: "#006D75",
                  fontSize: "clamp(14px, 4vw, 22px)",
                }}
              >
                스마트 일정 조율
              </h3>
              <p
                className="text-sm md:text-base text-gray-600 leading-5 md:leading-6"
                style={{ fontSize: "clamp(9px, 2.8vw, 15px)" }}
              >
                <strong>번거로운 일정 조율은 그만</strong>
                <br />
                보호자와 근로자 사이에 전화로 이루어지던 일정 조율을 온라인으로
                진행할 수 있습니다.
              </p>
            </div>

            {/* 상담일지 생성 */}
            <div
              className="flex flex-col items-center text-center mx-auto"
              style={{ width: "clamp(9rem, 22vw, 18rem)" }}
            >
              <div
                className="rounded-2xl flex items-center justify-center mb-3 md:mb-4 bg-gray-100"
                style={{
                  width: "clamp(6rem, 12vw, 10rem)",
                  height: "clamp(4.5rem, 8.5vw, 8rem)",
                  boxShadow: "inset 0 4px 6px rgba(0,0,0,0.06)",
                }}
              >
                <img
                  src="/images/candidate resumes and briefcase.png"
                  alt="상담일지 생성"
                  className="object-contain"
                  style={{
                    width: "clamp(3.2rem, 6.5vw, 7.5rem)",
                    height: "auto",
                  }}
                />
              </div>
              <h3
                className="text-lg sm:text-xl md:text-2xl font-bold mb-1 md:mb-2"
                style={{
                  color: "#006D75",
                  fontSize: "clamp(14px, 4vw, 22px)",
                }}
              >
                상담일지 생성
              </h3>
              <p
                className="text-sm md:text-base text-gray-600 leading-5 md:leading-6"
                style={{ fontSize: "clamp(9px, 2.8vw, 15px)" }}
              >
                <strong>문서 보관함에서 확인 가능</strong>
                <br />
                화상 상담으로 생성된 상담일지와 마스킹한 의료 문서들을 열람하고,
                인수인계시 공유할 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Section */}
      <section className="w-full" style={{ backgroundColor: "#F5F5F5" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-20">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 md:gap-12 mb-12 md:mb-16">
            <div className="w-full md:w-7/12 md:pr-12 text-center md:text-left">
              <Title
                level={2}
                className="text-4xl md:text-6xl font-pretendard-black mb-4 md:mb-6"
                style={{ color: "#006D75", fontSize: "clamp(24px, 7vw, 48px)" }}
              >
                대시보드 확인
              </Title>
              <Paragraph
                className="text-base md:text-lg text-gray-600 max-w-xs md:max-w-none mx-auto md:mx-0"
                style={{ fontSize: "clamp(14px, 3.6vw, 18px)" }}
              >
                필요한 정보를 한 눈에 확인할 수 있습니다. <br />
                오늘의 일정, 이후 상담 및 병원 일정, 담당 환자 리스트 확인, 복약
                체크가 가능합니다.
              </Paragraph>
            </div>
            <div className="w-full md:w-5/12">
              <img
                src="/images/mockup01.png"
                alt="Dashboard Mockup"
                className="w-full h-auto shadow-lg rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Health Monitoring Section */}
      <section className="w-full" style={{ backgroundColor: "#F5F5F5" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-20">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 md:gap-12 mb-12 md:mb-16">
            <div className="w-full md:w-5/12">
              <img
                src="/images/mockup01.png"
                alt="Health Monitoring Mockup"
                className="w-full h-auto shadow-lg rounded-2xl"
              />
            </div>
            <div className="w-full md:w-7/12 md:pl-12 text-center md:text-left">
              <Title
                level={2}
                className="text-4xl md:text-6xl font-pretendard-black mb-4 md:mb-6"
                style={{ color: "#006D75", fontSize: "clamp(24px, 7vw, 48px)" }}
              >
                건강 모니터링
              </Title>
              <Paragraph
                className="text-base md:text-lg text-gray-600 max-w-xs md:max-w-none mx-auto md:mx-0"
                style={{ fontSize: "clamp(14px, 3.6vw, 18px)" }}
              >
                매일 측정하는 혈압, 혈당, 체온과 환자 관찰 일지, 메모를 작성하고
                확인할 수 있고, 복약 내역 및 의료 문서를 자세히 확인할 수
                있습니다.
              </Paragraph>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule Matching Section */}
      <section className="w-full" style={{ backgroundColor: "#F5F5F5" }}>
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-16 md:py-20">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 md:gap-12 mb-12 md:mb-16">
            <div className="w-full md:w-7/12 md:pr-12 text-center md:text-left">
              <Title
                level={2}
                className="text-4xl md:text-6xl font-pretendard-black mb-4 md:mb-6"
                style={{ color: "#006D75", fontSize: "clamp(24px, 7vw, 48px)" }}
              >
                스마트 일정 매칭
              </Title>
              <Paragraph
                className="text-base md:text-lg text-gray-600 max-w-xs md:max-w-none mx-auto md:mx-0"
                style={{ fontSize: "clamp(14px, 3.6vw, 18px)" }}
              >
                전화로 진행되던 상담 문의를 온라인으로 진행할 수 있습니다.
                스마트 매칭으로 원하시는 날짜 중 적합한 날짜에 상담을
                매칭해드립니다.
              </Paragraph>
            </div>
            <div className="w-full md:w-5/12">
              <img
                src="/images/mockup01.png"
                alt="Schedule Matching Mockup"
                className="w-full h-auto shadow-lg rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
