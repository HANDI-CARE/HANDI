import {
  BarChartOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  HeartOutlined,
  TeamOutlined,
  UserOutlined,
} from "@ant-design/icons";
import {
  Button,
  Col,
  Modal,
  Row,
  Statistic,
  Steps,
  Table,
  Tabs,
  Tag,
  Typography,
} from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usePatients } from "../../../features/patient/application/hooks/usePatients";
import type { Patient } from "../../../features/patient/domain/Patient";
import { useUsers } from "../../../features/user/application/hooks/useUsers";
import type { User } from "../../../features/user/domain/User";
import { UserRole } from "../../../features/user/domain/User";
import { Card } from "../../components/atoms";
import { AppLayout } from "../../components/templates/AppLayout";

const { Title, Text, Paragraph } = Typography;
const { Step } = Steps;

export default function AdminHospital() {
  const navigate = useNavigate();

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 훅을 사용하여 간호사와 환자 데이터 가져오기
  const { data: nurses = [], isLoading: nursesLoading } = useUsers(
    UserRole.NURSE,
  );
  const { data: patientsData, isLoading: patientsLoading } = usePatients();

  const patients = patientsData?.patients || [];

  // 첫 방문 시 온보딩 모달 표시
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem(
      "admin-dashboard-onboarding",
    );
    if (!hasSeenOnboarding) {
      setShowOnboarding(true);
    }
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem("admin-dashboard-onboarding", "true");
    setShowOnboarding(false);
  };

  const onboardingSteps = [
    {
      title: "대시보드 개요",
      description: "관리자 대시보드의 주요 기능을 소개합니다.",
      content: (
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChartOutlined className="text-2xl text-blue-600" />
          </div>
          <Title level={4}>관리자 대시보드</Title>
          <Text type="secondary">
            병원 전체 운영 현황을 한눈에 파악하고 관리할 수 있는 대시보드입니다.
            <br />
            상단의 통계 카드에서 주요 지표를 확인하고, 하단에서 간호사와 환자를
            관리하세요.
          </Text>
        </div>
      ),
    },
    {
      title: "통계 현황",
      description: "병원 운영에 필요한 주요 통계를 확인합니다.",
      content: (
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BarChartOutlined className="text-2xl text-green-600" />
          </div>
          <Title level={4}>통계 현황</Title>
          <Text type="secondary">
            <strong>등록된 간호사:</strong> 현재 등록된 간호사 수를 확인할 수
            있습니다.
            <br />
            <strong>전체 환자:</strong> 병원에서 관리 중인 전체 환자 수를
            확인합니다.
            <br />
            <strong>오늘 상담:</strong> 오늘 예정된 상담 건수를 확인합니다.
            <br />
            <strong>시스템 가동률:</strong> 서비스의 안정성을 확인합니다.
          </Text>
        </div>
      ),
    },
    {
      title: "간호사 관리",
      description: "간호사 정보와 환자 배정 현황을 관리합니다.",
      content: (
        <div className="text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TeamOutlined className="text-2xl text-purple-600" />
          </div>
          <Title level={4}>간호사 관리</Title>
          <Text type="secondary">
            <strong>간호사 등록:</strong> 새로운 간호사를 등록할 수 있습니다.
            <br />
            <strong>간호사별 환자 배정:</strong> 각 간호사가 담당하는 환자 수와
            목록을 확인합니다.
            <br />
            <strong>간호사 관리 탭:</strong> 간호사 목록, 이메일, 담당 환자 수,
            등록일 등을 확인할 수 있습니다.
          </Text>
        </div>
      ),
    },
    {
      title: "환자 관리",
      description: "환자 정보와 간호사 배정 현황을 관리합니다.",
      content: (
        <div className="text-center">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserOutlined className="text-2xl text-orange-600" />
          </div>
          <Title level={4}>환자 관리</Title>
          <Text type="secondary">
            <strong>환자 등록:</strong> 새로운 환자를 등록할 수 있습니다.
            <br />
            <strong>환자 현황 탭:</strong> 환자 목록, 나이, 담당 간호사, 연락처,
            주소 등을 확인할 수 있습니다.
            <br />
            <strong>간호사 배정:</strong> 환자별로 담당 간호사를 배정하고 관리할
            수 있습니다.
          </Text>
        </div>
      ),
    },
  ];

  // 간호사별 환자 수 계산
  const nursePatientCounts = nurses.map((nurse) => ({
    nurseId: nurse.id,
    nurseName: nurse.name,
    patientCount: patients.filter((p) => p.nurseId === nurse.id).length,
  }));

  // 환자 데이터에 간호사 이름 추가
  const patientsWithNurseNames = patients.map((patient) => {
    const nurse = nurses.find((n) => n.id === patient.nurseId);
    return {
      ...patient,
      nurseName: nurse?.name || "미배정",
    };
  });
  const nurseColumns = [
    {
      title: "이름",
      dataIndex: "name",
      key: "name",
      render: (name: string) => (
        <div className="flex items-center gap-2">
          <UserOutlined />
          <span className="font-medium">{name}</span>
        </div>
      ),
    },
    {
      title: "이메일",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "담당 환자 수",
      key: "patientCount",
      render: (_: any, record: User) => {
        const patientCount = patients.filter(
          (p) => p.nurseId === record.id,
        ).length;
        return (
          <Tag
            color={
              patientCount > 2 ? "red" : patientCount > 1 ? "orange" : "green"
            }
          >
            {patientCount}명
          </Tag>
        );
      },
    },
    {
      title: "등록일",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: Date) => new Date(date).toLocaleDateString("ko-KR"),
    },
    {
      title: "상태",
      key: "status",
      render: () => <Tag color="success">활성</Tag>,
    },
  ];

  const patientColumns = [
    {
      title: "이름",
      dataIndex: "name",
      key: "name",
      render: (name: string, record: Patient & { nurseName: string }) => (
        <div className="flex items-center gap-2">
          <UserOutlined />
          <span className="font-medium">{name}</span>
          <Tag color={record.gender === "male" ? "blue" : "pink"}>
            {record.gender === "male" ? "남성" : "여성"}
          </Tag>
        </div>
      ),
    },
    {
      title: "나이",
      dataIndex: "age",
      key: "age",
      render: (age: number) => `${age}세`,
    },
    {
      title: "담당 간호사",
      dataIndex: "nurseName",
      key: "nurseName",
      render: (nurseName: string) => <Tag color="processing">{nurseName}</Tag>,
    },
    {
      title: "연락처",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
    },
    {
      title: "주소",
      dataIndex: "address",
      key: "address",
    },
    {
      title: "등록일",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date: Date) => new Date(date).toLocaleDateString("ko-KR"),
    },
  ];

  const tabItems = [
    {
      key: "1",
      label: "간호사 관리",
      children: (
        <Table
          columns={nurseColumns}
          dataSource={nurses}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          loading={nursesLoading}
        />
      ),
    },
    {
      key: "2",
      label: "환자 현황",
      children: (
        <Table
          columns={patientColumns}
          dataSource={patientsWithNurseNames}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          loading={patientsLoading}
        />
      ),
    },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">병원 관리</h1>
            <p className="text-gray-600 mt-1">
              병원 전체 운영 현황을 관리하고 모니터링하세요
            </p>
          </div>
          <div className="flex space-x-3">
            <Button
              type="text"
              icon={<CheckCircleOutlined />}
              onClick={() => setShowOnboarding(true)}
              className="text-blue-600 hover:text-blue-800"
            >
              도움말 보기
            </Button>
            <Button
              type="primary"
              onClick={() => navigate("/admin/nurses/add")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              간호사 등록
            </Button>
            <Button
              type="primary"
              onClick={() => navigate("/admin/patients/add")}
              className="bg-green-600 hover:bg-green-700"
            >
              환자 등록
            </Button>
          </div>
        </div>

        {/* 통계 개요 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="등록된 간호사"
                value={nurses.length}
                prefix={<TeamOutlined />}
                valueStyle={{ color: "#3f8600" }}
                suffix="명"
                loading={nursesLoading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="전체 환자"
                value={patients.length}
                prefix={<UserOutlined />}
                valueStyle={{ color: "#1890ff" }}
                suffix="명"
                loading={patientsLoading}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="오늘 상담"
                value={12}
                prefix={<CalendarOutlined />}
                valueStyle={{ color: "#722ed1" }}
                suffix="건"
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="시스템 가동률"
                value={99.8}
                prefix={<HeartOutlined />}
                valueStyle={{ color: "#cf1322" }}
                suffix="%"
              />
            </Card>
          </Col>
        </Row>

        {/* 간호사별 환자 배정 현황 */}
        <Card title="간호사별 환자 배정 현황">
          <Row gutter={[16, 16]}>
            {nurses.map((nurse) => {
              const assignedPatients = patients.filter(
                (p) => p.nurseId === nurse.id,
              );
              return (
                <Col xs={24} md={8} key={nurse.id}>
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <UserOutlined className="text-blue-600" />
                        <span className="font-medium">{nurse.name}</span>
                      </div>
                      <Tag
                        color={
                          assignedPatients.length > 2
                            ? "red"
                            : assignedPatients.length > 1
                              ? "orange"
                              : "green"
                        }
                      >
                        {assignedPatients.length}명
                      </Tag>
                    </div>
                    <div className="text-sm text-gray-600">
                      {assignedPatients.length > 0 ? (
                        <div className="space-y-1">
                          {assignedPatients.slice(0, 3).map((patient) => (
                            <div
                              key={patient.id}
                              className="flex justify-between"
                            >
                              <span>{patient.name}</span>
                              <span className="text-gray-500">
                                {patient.age}세
                              </span>
                            </div>
                          ))}
                          {assignedPatients.length > 3 && (
                            <div className="text-gray-500 text-xs">
                              외 {assignedPatients.length - 3}명
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-gray-400">
                          배정된 환자가 없습니다
                        </div>
                      )}
                    </div>
                  </div>
                </Col>
              );
            })}
          </Row>
        </Card>

        {/* 상세 관리 탭 */}
        <Card>
          <Tabs items={tabItems} />
        </Card>
      </div>

      {/* 온보딩 모달 */}
      <Modal
        title="관리자 대시보드 사용법"
        open={showOnboarding}
        onCancel={handleOnboardingComplete}
        footer={[
          <Button
            key="prev"
            onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
          >
            이전
          </Button>,
          currentStep === onboardingSteps.length - 1 ? (
            <Button
              key="complete"
              type="primary"
              onClick={handleOnboardingComplete}
            >
              완료
            </Button>
          ) : (
            <Button
              key="next"
              type="primary"
              onClick={() => setCurrentStep(currentStep + 1)}
            >
              다음
            </Button>
          ),
        ]}
        width={600}
        centered
      >
        <div className="py-4">
          <Steps
            current={currentStep}
            onChange={setCurrentStep}
            className="mb-6"
          >
            {onboardingSteps.map((step, index) => (
              <Step
                key={index}
                title={step.title}
                description={step.description}
              />
            ))}
          </Steps>
          <div className="p-4 bg-gray-50 rounded-lg">
            {onboardingSteps[currentStep].content}
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
