import { CloseOutlined, SearchOutlined } from "@ant-design/icons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Card,
  ConfigProvider,
  DatePicker,
  Divider,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Spin,
  Typography,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useEffect, useState } from "react";
import type { DrugInfo } from "~/features/drug/application/domain/DrugInfo";
import type { MedicationScheduleTime } from "~/features/patient/domain/MedicationItem";
import type { AddPrescriptionRequestDto } from "~/features/patient/infrastructure/dto/PatientDto";
import { httpClient } from "~/shared/infrastructure/api/httpClient";
import { formatDate } from "~/shared/utils/dateUtils";
import MedicationTimingTag from "../MedicationTimingTag";
import DetectPrescriptionModal from "./DetectPrescriptionModal";

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Text, Title } = Typography;

type RangeValue = [Dayjs | null, Dayjs | null] | null;

// MedicineTimingCard에서 사용하는 타이밍 옵션들
const medicationTimings: MedicationScheduleTime[] = [
  "BEFORE_BREAKFAST",
  "AFTER_BREAKFAST",
  "BEFORE_LUNCH",
  "AFTER_LUNCH",
  "BEFORE_DINNER",
  "AFTER_DINNER",
  "BEDTIME",
];

interface AddPrescriptionModalProps {
  open: boolean;
  onClose: () => void;
  patientId: number;
}

export default function AddPrescriptionModal({
  open,
  onClose,
  patientId,
}: AddPrescriptionModalProps) {
  const handleCancel = () => {
    onClose();
  };

  return (
    <ConfigProvider theme={{ token: { motion: false } }}>
      <Modal
        open={open}
        onCancel={handleCancel}
        title="처방 내역"
        destroyOnHidden
        footer={null}
        width={600}
        className="max-h-[90vh] overflow-auto"
      >
        <AddPrescriptionModalContent onClose={onClose} patientId={patientId} />
      </Modal>
    </ConfigProvider>
  );
}

function AddPrescriptionModalContent({
  onClose,
  patientId,
}: {
  onClose: () => void;
  patientId: number;
}) {
  const [form] = Form.useForm();
  const [prescriptionTitle, setPrescriptionTitle] = useState("");
  const [selectedTimes, setSelectedTimes] = useState<MedicationScheduleTime[]>(
    []
  );
  const [dateRange, setDateRange] = useState<RangeValue>([
    dayjs(),
    dayjs().add(7, "day"),
  ]);
  const [drugInfoList, setDrugInfoList] = useState<DrugInfo[]>([]);
  const [drugSummaryInfoList, setDrugSummaryInfoList] = useState<
    DrugSummaryInfo[]
  >([]);
  const [drugSearchQuery, setDrugSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<DrugSearchResult | null>(
    null
  );

  // 약물 검색 API 호출 함수 (구현은 비워놔)
  const searchDrugs = async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }
    let searchResult: DrugSearchResult;
    try {
      const response = await httpClient.post<DrugSearchResult>(
        `/api/v1/ai/drug/searchByName`,
        {
          query: query,
          limit: 5,
        }
      );
      searchResult = response.data;
    } catch (error) {
      console.error(error);
      searchResult = mockSearchResult;
    }
    setSearchResults(searchResult);
  };

  // 검색어 변경 시 API 호출
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchDrugs(drugSearchQuery);
    }, 300); // 300ms 디바운싱

    return () => clearTimeout(timeoutId);
  }, [drugSearchQuery]);

  const handleTimingSelect = (timing: MedicationScheduleTime) => {
    if (selectedTimes.includes(timing)) {
      setSelectedTimes(selectedTimes.filter((t) => t !== timing));
    } else {
      setSelectedTimes([...selectedTimes, timing]);
    }
  };

  const isTimingSelected = (timing: MedicationScheduleTime) => {
    return selectedTimes.includes(timing);
  };

  const addDrugToList = (selectedDrug: DrugInfo) => {
    setDrugSearchQuery("");
    setSearchResults(null);
    setDrugInfoList((prev) => [...prev, selectedDrug]);
    setDrugSummaryInfoList((prev) => [
      ...prev,
      {
        name: selectedDrug.productName,
        capacity: selectedDrug.dosage,
      },
    ]);
  };

  const removeDrugFromList = (index: number) => {
    // drugInfoList와 drugSummaryInfoList의 index 번째를 제거
    setDrugInfoList((prev) => prev.filter((_, i) => i !== index));
    setDrugSummaryInfoList((prev) => prev.filter((_, i) => i !== index));
  };

  const queryClient = useQueryClient();

  const { mutate: createPrescription, isPending: isCreatingPrescription } =
    useMutation({
      mutationFn: (prescriptionData: AddPrescriptionRequestDto) =>
        httpClient.post<void>(
          `/api/v1/medicationSchedules/senior/${patientId}`,
          prescriptionData
        ),
      onSuccess: () => {
        // 환자 목록 쿼리 무효화하여 리패치 유도
        queryClient.invalidateQueries({
          queryKey: ["patient", patientId, "medicationSchedules"],
          exact: false,
        });
      },
    });

  const handleSave = async () => {
    createPrescription({
      medicationName: prescriptionTitle,
      startDate: formatDate(dateRange![0]!.toDate()),
      endDate: formatDate(dateRange![1]!.toDate()),
      description: {
        drug_candidates: drugInfoList,
      },
      medicationTimes: selectedTimes,
      drug_summary: drugSummaryInfoList,
    });

    onClose();
  };

  // 처방전 인식 모달 관련
  const [isDetectPrescriptionModalOpen, setIsDetectPrescriptionModalOpen] =
    useState(false);
  const showDetectPrescriptionModal = () => {
    setIsDetectPrescriptionModalOpen(true);
  };

  const onImageDetectDone = (result: DrugDetectResult) => {
    setDrugInfoList((prev) => [...prev, ...result.drug_candidates]);
    setDrugSummaryInfoList((prev) => [...prev, ...result.drug_summary]);
  };

  return (
    <Spin
      size="large"
      spinning={isCreatingPrescription}
      tip="처방 정보를 저장 중이에요."
    >
      <div className="px-2">
        <Form
          form={form}
          layout="vertical"
          className="space-y-4 flex flex-col gap-4"
        >
          {/* 처방 내역 입력 */}
          <div>
            <Input
              placeholder="처방 내역을 입력하세요"
              value={prescriptionTitle}
              onChange={(e) => setPrescriptionTitle(e.target.value)}
              size="large"
              className="mb-4"
            />
          </div>

          {/* 복용 기간 */}
          <div className="flex flex-col gap-2">
            <Text strong>복용 기간</Text>
            <RangePicker
              value={dateRange}
              onChange={(dates) => setDateRange(dates)}
              format="YYYY-MM-DD"
              placeholder={["2025-01-01", "2025-01-07"]}
              size="large"
              className="w-full"
              allowClear={false}
            />
            <div className="flex gap-2 mt-2">
              <Button
                size="small"
                onClick={() =>
                  setDateRange((prev) => [
                    prev?.[0] ?? dayjs(),
                    prev?.[0]?.add(3, "day") ?? dayjs().add(3, "day"),
                  ])
                }
              >
                3일
              </Button>
              <Button
                size="small"
                onClick={() =>
                  setDateRange((prev) => [
                    prev?.[0] ?? dayjs(),
                    prev?.[0]?.add(7, "day") ?? dayjs().add(7, "day"),
                  ])
                }
              >
                7일
              </Button>
              <Button
                size="small"
                onClick={() =>
                  setDateRange((prev) => [
                    prev?.[0] ?? dayjs(),
                    prev?.[0]?.add(14, "day") ?? dayjs().add(14, "day"),
                  ])
                }
              >
                14일
              </Button>
              <Button
                size="small"
                onClick={() =>
                  setDateRange((prev) => [
                    prev?.[0] ?? dayjs(),
                    prev?.[0]?.add(30, "day") ?? dayjs().add(30, "day"),
                  ])
                }
              >
                30일
              </Button>
            </div>
          </div>

          {/* 복용 시기 */}
          <div className="flex flex-col gap-2">
            <Text strong>복용 시기</Text>
            <div className="flex flex-row flex-wrap gap-2">
              {medicationTimings.map((timing) => (
                <div
                  key={timing}
                  className="contents"
                  onClick={() => handleTimingSelect(timing)}
                >
                  <MedicationTimingTag
                    className="cursor-pointer"
                    timing={timing}
                    isEnabled={isTimingSelected(timing)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 약물 정보 */}
          <div className="flex flex-col gap-2">
            <Text strong>약물 정보</Text>
            {drugInfoList.length === 0 ? (
              <div className="bg-gray-50 p-8 rounded-lg text-center">
                <Empty
                  description={
                    <>
                      약물을 추가해주세요.
                      <br />
                      하단에 처방받은 약 정보를 입력하여 검색하거나,
                      <br />
                      처방전 사진을 올려주시면 자동으로 추가해드려요.
                    </>
                  }
                />
              </div>
            ) : (
              <div className="bg-gray-50 p-6 rounded-lg space-y-3">
                {drugInfoList.map((drugInfo, index) => (
                  <>
                    <div className="flex flex-row gap-4 items-start">
                      <img
                        src={drugInfo.image}
                        alt={drugInfo.productName}
                        className="max-w-48 md:max-w-56 lg:max-w-64 rounded-lg"
                      />
                      <div className="flex flex-col flex-1">
                        <Title level={5}>{drugInfo.productName}</Title>
                        {drugInfo.dosage ? (
                          <Text>{drugInfo.dosage}</Text>
                        ) : (
                          <Text type="secondary">용량 미상</Text>
                        )}
                        {drugInfo.manufacturer ? (
                          <Text>{drugInfo.manufacturer}</Text>
                        ) : (
                          <Text type="secondary">제조사 미상</Text>
                        )}
                      </div>
                      <CloseOutlined
                        onClick={() => removeDrugFromList(index)}
                      />
                    </div>
                    {index !== drugInfoList.length - 1 && <Divider />}
                  </>
                ))}
              </div>
            )}
          </div>
          {/* 처방전 인식 */}
          <Button className="w-full" onClick={showDetectPrescriptionModal}>
            사진으로부터 자동 추가
          </Button>

          {/* 약물 검색 및 추가 */}
          <div className="flex flex-col gap-2">
            <Text strong>약물 검색</Text>
            <div className="space-y-3">
              <Input
                placeholder="약물을 검색하여 추가하세요."
                value={drugSearchQuery}
                onChange={(e) => setDrugSearchQuery(e.target.value)}
                prefix={<SearchOutlined className="text-gray-400" />}
                size="large"
              />
              {searchResults !== null && (
                <Card
                  className="max-h-48 overflow-auto"
                  styles={{ body: { padding: "8px" } }}
                >
                  {searchResults.results.length > 0 ? (
                    <List
                      size="small"
                      dataSource={searchResults?.results}
                      renderItem={(item) => (
                        <List.Item
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => addDrugToList(item)}
                        >
                          <div>
                            <div className="font-medium">
                              {item.productName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {item.manufacturer} • {item.dosage}
                            </div>
                          </div>
                        </List.Item>
                      )}
                    />
                  ) : (
                    <Empty description="검색 결과가 없습니다." />
                  )}
                </Card>
              )}
            </div>
          </div>

          {/* 하단 버튼 */}
          <div className="flex justify-end gap-3 pt-4">
            <Button size="large" onClick={onClose} className="px-8">
              취소
            </Button>
            <Button
              type="primary"
              size="large"
              onClick={handleSave}
              className="px-8"
            >
              저장
            </Button>
          </div>
        </Form>
      </div>
      {/* 처방전 인식 모달 */}
      <DetectPrescriptionModal
        open={isDetectPrescriptionModalOpen}
        onClose={() => setIsDetectPrescriptionModalOpen(false)}
        onDetectDone={onImageDetectDone}
      />
    </Spin>
  );
}

export interface DrugSearchResult {
  query: string;
  results: DrugInfo[];
  total_found: number;
}

const mockSearchResult: DrugSearchResult = {
  query: "아스피린",
  results: [
    {
      productName: "아스피린",
      extraInfo: "string",
      dosage: "dosage",
      manufacturer: "제조사",
      appearance: "string",
      dosageForm: "string",
      description: null,
      image: "string",
      category: "string",
      formCodeName: "string",
      thicknessMm: "string",
    },
    {
      productName: "아스피린",
      extraInfo: "string",
      dosage: "dosage",
      manufacturer: "제조사",
      appearance: "string",
      dosageForm: "string",
      description: null,
      image: "string",
      category: "string",
      formCodeName: "string",
      thicknessMm: "string",
    },
    {
      productName: "아스피린",
      extraInfo: "string",
      dosage: "dosage",
      manufacturer: "제조사",
      appearance: "string",
      dosageForm: "string",
      description: null,
      image: "string",
      category: "string",
      formCodeName: "string",
      thicknessMm: "string",
    },
  ],
  total_found: 3,
};

export interface DrugDetectResult {
  drug_candidates: DrugInfo[];
  drug_summary: DrugSummaryInfo[];
}
export interface DrugSummaryInfo {
  name: string;
  capacity: string;
}
