import {
  Card,
  Col,
  ConfigProvider,
  Empty,
  Input,
  Modal,
  Row,
  Skeleton,
  Space,
  Spin,
  Typography,
} from "antd";
import { useState } from "react";
import { useParams } from "react-router";
import type { ConsultationRecord } from "~/features/patient/domain/ConsultationRecord";
import type { DocumentItem } from "~/features/patient/domain/DocumentItem";
import type { MedicationItem } from "~/features/patient/domain/MedicationItem";
import type { ObservationRecord } from "~/features/patient/domain/ObservationRecord";
import { getThisWeekEnd, getThisWeekStart } from "~/shared/utils/weekUtils";
import {
  usePatient,
  usePatientHealthRecords,
  usePatientObservationRecords,
} from "../../../../features/patient/application/hooks/usePatients";
import { AppLayout } from "../../../components/templates/AppLayout";
import ConsultationRecordCard from "./components/ConsultationRecordCard";
import DocumentItemCard from "./components/DocumentCard";
import MedicationItemCard from "./components/MedicationItemCard";
import ObservationRecordCard from "./components/ObservationRecordCard";
import VitalSignCard, {
  type VitalSignRecord,
} from "./components/VitalSignCard";
import AddDocumentModal from "./components/modal/AddDocumentModal";
import AddPrescriptionModal from "./components/modal/AddPrescriptionModal";
import ObservationRecordDetail from "./components/modal/ObservationRecordDetail";
import ObservationRecordHistory from "./components/modal/ObservationRecordHistory";

const { Title, Text, Link: TypographyLink } = Typography;
const { TextArea } = Input;

export default function PatientDetail() {
  const { patientId: patientIdStr } = useParams();
  const [memoText, setMemoText] = useState(
    "이빨이 약하시니 식사에 조심해야 함",
  );

  if (patientIdStr === undefined) {
    throw new Error("patientId is undefined");
  }
  const patientId = parseInt(patientIdStr);

  // 훅을 사용하여 환자 정보와 건강 기록 가져오기
  const {
    data: patient,
    isLoading: patientLoading,
    error: patientError,
  } = usePatient(patientId.toString());
  const {
    data: healthRecords = [],
    isLoading: recordsLoading,
    error: recordsError,
  } = usePatientHealthRecords(patientId.toString(), 10);

  // 최신 순으로 정렬
  const sortedHealthRecords = [...healthRecords].reverse();

  // 차트 데이터 변환
  const chartData = sortedHealthRecords.map((record) => ({
    date: record.recordedAt,
    bloodPressure: record.bloodPressure.systolic,
    bloodSugar: record.bloodSugar,
    temperature: record.temperature,
  })) satisfies VitalSignRecord[];

  const consultationRecords: ConsultationRecord[] = [
    {
      id: 1,
      status: "PENDING",
      title: "진료가 예정되어 있습니다.",
      content: "",
      createdAt: new Date("2025-07-09"),
      classification: "신경계",
    },
    {
      id: 2,
      status: "COMPLETED",
      title: "허리 통증에 대한 진료",
      content:
        "어떠어떠한 통증에 대한 진료를 봤고 어떠어떠한 소견을 내었으며, 앞으로 주의가 필...",
      createdAt: new Date("2025-07-06"),
      classification: "신경계",
    },
    {
      id: 3,
      status: "COMPLETED",
      title: "허리 통증에 대한 진료",
      content:
        "어떠어떠한 통증에 대한 진료를 봤고 어떠어떠한 소견을 내었으며, 앞으로 주의가 필...",
      createdAt: new Date("2025-07-06"),
      classification: "신경계",
    },
  ];

  const medicationItems: MedicationItem[] = [
    {
      name: "혈압약, 위장약",
      startDate: new Date("2025-07-17"),
      endDate: new Date("2025-07-24"),
      createdAt: new Date(),
      description:
        "냉장고는 습도가 높아 약에 곰팡이, 침전물이 생기고 성분이 변질될 수 있습니다. 직사광선이 없고 바람이 잘 통하는 서늘한 곳에 보관하세요. 냉장보관하는 약은 조제 시 따로 냉장보관임을 표시해서 줍니다.",
      info: "이 내용은 소비자의 안전한 선택을 위해 허가사항을 요약한 것이므로 사용전 반드시 첨부문서를 확인할 것.",
      schedule: ["AFTER_BREAKFAST", "AFTER_LUNCH", "AFTER_DINNER", "BEDTIME"],
      takenSchedules: ["AFTER_LUNCH", "AFTER_DINNER"],
    },
    {
      name: "감기약",
      startDate: new Date("2025-07-17"),
      endDate: new Date("2025-07-24"),
      createdAt: new Date(),
      description:
        "냉장고는 습도가 높아 약에 곰팡이, 침전물이 생기고 성분이 변질될 수 있습니다. 직사광선이 없고 바람이 잘 통하는 서늘한 곳에 보관하세요. 냉장보관하는 약은 조제 시 따로 냉장보관임을 표시해서 줍니다.",
      info: "이 내용은 소비자의 안전한 선택을 위해 허가사항을 요약한 것이므로 사용전 반드시 첨부문서를 확인할 것.",
      schedule: ["AFTER_BREAKFAST", "BEDTIME"],
      takenSchedules: [],
    },
  ];

  const documentItems: DocumentItem[] = Array(5)
    .fill(null)
    .map((_, index) => ({
      name: "진료확인서",
      uploadedAt: new Date("2025-07-06"),
      // TODO: 추후 실제 데이터로 교체 필요
      imageUrls: ["https://i.imgur.com/DnQM6fx.jpeg"],
    }));

  // 환자 관찰 일지 관련
  const { data: observationRecords, isLoading: observationRecordsLoading } =
    usePatientObservationRecords({
      startDate: getThisWeekStart(),
      endDate: getThisWeekEnd(),
      page: 1,
      size: 99999,
    });

  // 관찰 일지 상세보기 모달
  const [
    isObservationRecordDetailModalOpen,
    setIsObservationRecordDetailModalOpen,
  ] = useState(false);
  const showObservationRecordDetailModal = () => {
    setIsObservationRecordDetailModalOpen(true);
  };
  const [selectedObservationRecord, setSelectedObservationRecord] =
    useState<ObservationRecord>();
  const handleObservationRecordClick = (record: ObservationRecord) => {
    setSelectedObservationRecord(record);
    setIsObservationRecordDetailModalOpen(true);
  };

  // 관찰 일지 더보기 모달
  const [
    isObservationRecordHistoryModalOpen,
    setIsObservationRecordHistoryModalOpen,
  ] = useState(false);
  const showObservationRecordModal = () => {
    setIsObservationRecordHistoryModalOpen(true);
  };

  // 복약 내역 추가 모달
  const [isAddPrescriptionModalOpen, setIsAddPrescriptionModalOpen] =
    useState(false);
  const showAddPrescriptionModal = () => {
    setIsAddPrescriptionModalOpen(true);
  };

  // 문서 추가 모달
  const [isAddDocumentModalOpen, setIsAddDocumentModalOpen] = useState(false);
  const showAddDocumentModal = () => {
    setIsAddDocumentModalOpen(true);
  };

  // 에러 상태
  if (patientError || recordsError) {
    return (
      <AppLayout>
        <div className="p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-800 font-medium">데이터 로딩 실패</p>
            <p className="text-red-600 text-sm">
              환자 정보를 불러오는 중 오류가 발생했습니다. 다시 시도해주세요.
            </p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex flex-col p-6 gap-4">
        {patient ? (
          <Title level={3}>{patient.name} 어르신</Title>
        ) : (
          <ConfigProvider
            theme={{
              components: {
                Skeleton: {
                  titleHeight: 24,
                },
              },
            }}
          >
            <Skeleton active paragraph={false} title={{ width: "192px" }} />
          </ConfigProvider>
        )}

        {/* 건강 지표 섹션 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <Card>
              <VitalSignCard
                records={chartData}
                dataKey="bloodPressure"
                title={
                  <div className="flex flex-row gap-2 items-center">
                    <Title level={4}>혈압</Title>
                    <Text type="secondary">mmHg</Text>
                  </div>
                }
                lineColor="#1890ff"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <VitalSignCard
                records={chartData}
                dataKey="bloodSugar"
                title={
                  <div className="flex flex-row gap-2 items-center">
                    <Title level={4}>혈당</Title>
                    <Text type="secondary">mg/dL</Text>
                  </div>
                }
                lineColor="#fa8c16"
              />
            </Card>
          </Col>
          <Col xs={24} sm={8}>
            <Card>
              <VitalSignCard
                records={chartData}
                dataKey="temperature"
                title={
                  <div className="flex flex-row gap-2 items-center">
                    <Title level={4}>체온</Title>
                    <Text type="secondary">°C</Text>
                  </div>
                }
                lineColor="#f5222d"
              />
            </Card>
          </Col>
        </Row>

        {/* 관찰 일지와 최근 진료 섹션 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={12}>
            <Spin spinning={observationRecordsLoading}>
              <Card
                title="관찰 일지"
                extra={
                  <TypographyLink onClick={showObservationRecordModal}>
                    더보기
                  </TypographyLink>
                }
                className="h-full"
                styles={{
                  body: {
                    maxHeight: "min(25vh, 24rem)",
                    overflowY: "scroll",
                  },
                }}
              >
                <Space direction="vertical" className="w-full" size="middle">
                  {/* 관찰 일지가 비어있을 경우 비어있음을 표시 */}
                  {!observationRecords?.data?.length ? (
                    <Empty description="작성된 관찰 일지가 없어요." />
                  ) : (
                    // 관찰 일지가 존재할 경우 표시
                    observationRecords?.data?.map((record) => (
                      <ObservationRecordCard
                        key={record.significantId}
                        record={record}
                        onClick={() => handleObservationRecordClick(record)}
                        ellipsis
                      />
                    ))
                  )}
                </Space>
              </Card>
            </Spin>
          </Col>
          <Col xs={24} lg={12}>
            <Card
              title="최근 진료"
              extra={<TypographyLink>더보기</TypographyLink>}
              className="h-full"
              styles={{
                body: {
                  maxHeight: "min(25vh, 24rem)",
                  overflowY: "scroll",
                },
              }}
            >
              <Space direction="vertical" className="w-full" size="middle">
                {consultationRecords.map((record, index) => (
                  <ConsultationRecordCard
                    key={index}
                    record={record}
                    ellipsis
                  />
                ))}
              </Space>
            </Card>
          </Col>
        </Row>

        {/* 복약 내역 섹션 */}
        <Card
          title="복약 내역"
          extra={
            <TypographyLink onClick={showAddPrescriptionModal}>
              추가하기
            </TypographyLink>
          }
        >
          <Space direction="vertical" style={{ width: "100%" }} size="large">
            {medicationItems.map((item, index) => (
              <MedicationItemCard key={index} item={item} />
            ))}
          </Space>
        </Card>

        {/* 문서보관함 섹션 */}
        <Card
          title="문서보관함"
          extra={
            <div className="flex flex-row gap-4">
              <TypographyLink onClick={showAddDocumentModal}>
                추가
              </TypographyLink>
              <TypographyLink>더보기</TypographyLink>
            </div>
          }
        >
          <Row gutter={[16, 16]}>
            {documentItems.map((item, index) => (
              <Col xs={24} sm={12} md={8} key={index}>
                <DocumentItemCard document={item} />
              </Col>
            ))}
          </Row>
        </Card>

        {/* 메모 섹션 */}
        <Card title="메모">
          <div className="relative">
            <TextArea
              value={memoText}
              onChange={(e) => setMemoText(e.target.value)}
              className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="메모를 입력하세요..."
              maxLength={200}
            />
            <div className="absolute bottom-2 right-2 text-sm text-gray-400">
              {memoText.length}/100
            </div>
          </div>
        </Card>
      </div>
      {/* 관찰 일지 더보기 모달 */}
      <ConfigProvider theme={{ token: { motion: false } }}>
        <Modal
          title="관찰 일지"
          open={isObservationRecordHistoryModalOpen}
          onCancel={() => setIsObservationRecordHistoryModalOpen(false)}
          onOk={() => setIsObservationRecordHistoryModalOpen(false)}
          destroyOnHidden
          footer={null}
        >
          <ObservationRecordHistory patientId={patientId} />
        </Modal>
      </ConfigProvider>
      {/* 관찰 일지 상세보기 모달 */}
      <ConfigProvider theme={{ token: { motion: false } }}>
        <Modal
          title="관찰 일지"
          open={isObservationRecordDetailModalOpen}
          onCancel={() => setIsObservationRecordDetailModalOpen(false)}
          onOk={() => setIsObservationRecordDetailModalOpen(false)}
          destroyOnHidden
          footer={null}
        >
          <ObservationRecordDetail
            patientId={patientId}
            record={selectedObservationRecord}
            onClose={() => setIsObservationRecordDetailModalOpen(false)}
          />
        </Modal>
      </ConfigProvider>
      {/* 복약 내역 추가 모달 */}
      <AddPrescriptionModal
        open={isAddPrescriptionModalOpen}
        onClose={() => setIsAddPrescriptionModalOpen(false)}
      />
      {/* 문서 추가 모달 */}
      <AddDocumentModal
        open={isAddDocumentModalOpen}
        onClose={() => setIsAddDocumentModalOpen(false)}
        seniorId={patientId}
      />
    </AppLayout>
  );
}
