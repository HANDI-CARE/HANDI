import { useState, useEffect } from "react";
import { 
  ConfigProvider, 
  Modal, 
  Input, 
  DatePicker, 
  Button, 
  Tag, 
  Form, 
  Space,
  Divider,
  List,
  Card
} from "antd";
import { SearchOutlined, CloseOutlined } from "@ant-design/icons";
import dayjs, { type Dayjs } from "dayjs";
import type { RangePickerProps } from "antd/es/date-picker";
import type { PrescriptionItem } from "~/features/patient/domain/PrescriptionItem";
import type { DrugInfo } from "~/features/drug/application/domain/DrugInfo";
import type { MedicationScheduleTime } from "~/features/patient/domain/MedicationItem";
import MedicationTimingTag from "../MedicationTimingTag";

const { RangePicker } = DatePicker;
const { TextArea } = Input;

type RangeValue = [Dayjs | null, Dayjs | null] | null;

// MedicineTimingCard에서 사용하는 타이밍 옵션들
const medicationTimings: MedicationScheduleTime[] = [
  "BEFORE_BREAKFAST",
  "AFTER_BREAKFAST", 
  "BEFORE_LUNCH",
  "AFTER_LUNCH",
  "BEFORE_DINNER",
  "AFTER_DINNER",
  "BEDTIME"
];

interface DrugSearchResult {
  id: string;
  name: string;
  manufacturer: string;
  dosage: string;
}

interface AddPrescriptionModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AddPrescriptionModal({
  open,
  onClose,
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
        width={800}
        className="max-h-[90vh] overflow-auto"
      >
        <AddPrescriptionModalContent onClose={onClose} />
      </Modal>
    </ConfigProvider>
  );
}

function AddPrescriptionModalContent({ onClose }: { onClose: () => void }) {
  const [form] = Form.useForm();
  const [prescriptionTitle, setPrescriptionTitle] = useState("");
  const [selectedTimes, setSelectedTimes] = useState<MedicationScheduleTime[]>([]);
  const [dateRange, setDateRange] = useState<RangeValue>([dayjs(), dayjs().add(7, 'day')]);
  const [drugList, setDrugList] = useState<DrugInfo[]>([]);
  const [drugSearchQuery, setDrugSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<DrugSearchResult[]>([]);

  // 약물 검색 API 호출 함수 (구현은 비워놔)
  const searchDrugs = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    // TODO: 실제 API 호출 구현
    // const response = await drugSearchAPI(query);
    // setSearchResults(response.data);
    
    // 임시 모킹 데이터
    const mockResults: DrugSearchResult[] = [
      { id: "1", name: `${query}정`, manufacturer: "한국제약", dosage: "250mg" },
      { id: "2", name: `${query}캡슐`, manufacturer: "대한약품", dosage: "500mg" },
    ];
    setSearchResults(mockResults);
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
      setSelectedTimes(selectedTimes.filter(t => t !== timing));
    } else {
      setSelectedTimes([...selectedTimes, timing]);
    }
  };

  const isTimingSelected = (timing: MedicationScheduleTime) => {
    return selectedTimes.includes(timing);
  };

  const addDrugToList = (searchResult: DrugSearchResult) => {
    const newDrug: DrugInfo = {
      productName: searchResult.name,
      extraInfo: "녹색 원형",
      dosage: searchResult.dosage,
      manufacturer: searchResult.manufacturer,
      appearance: "원형",
      dosageForm: "정제",
      image: "",
      category: "약물",
      formCodeName: "정제",
      thicknessMm: "3.5"
    };
    
    setDrugList([...drugList, newDrug]);
    setDrugSearchQuery("");
    setSearchResults([]);
  };

  const removeDrugFromList = (index: number) => {
    setDrugList(drugList.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      console.log("저장할 데이터:", {
        ...values,
        prescriptionTitle,
        dateRange,
        selectedTimes,
        drugList
      });
      onClose();
    });
  };

  return (
    <div className="px-2">
      <Form form={form} layout="vertical" className="space-y-4">
        {/* 처방 내역 입력 */}
        <div>
          <label className="block text-sm font-medium mb-2">처방 내역</label>
          <Input
            placeholder="처방 내역을 입력하세요"
            value={prescriptionTitle}
            onChange={(e) => setPrescriptionTitle(e.target.value)}
            size="large"
            className="mb-4"
          />
        </div>

        {/* 복용 기간 */}
        <div>
          <label className="block text-sm font-medium mb-2">복용 기간</label>
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates)}
            format="YYYY-MM-DD"
            placeholder={["2023-09-02", "2023-09-09"]}
            size="large"
            className="w-full"
          />
          <div className="flex gap-2 mt-2">
            <Button size="small" onClick={() => setDateRange([dayjs(), dayjs().add(3, 'day')])}>3일</Button>
            <Button size="small" onClick={() => setDateRange([dayjs(), dayjs().add(7, 'day')])}>7일</Button>
            <Button size="small" onClick={() => setDateRange([dayjs(), dayjs().add(14, 'day')])}>14일</Button>
            <Button size="small" onClick={() => setDateRange([dayjs(), dayjs().add(30, 'day')])}>30일</Button>
          </div>
        </div>

        {/* 복용 시기 */}
        <div>
          <label className="block text-sm font-medium mb-2">복용 시기</label>
          <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
            {medicationTimings.map(timing => (
              <div 
                key={timing}
                className={`cursor-pointer transition-all duration-200 ${
                  isTimingSelected(timing) 
                    ? 'ring-2 ring-blue-500 ring-opacity-50' 
                    : 'hover:shadow-md'
                }`}
                onClick={() => handleTimingSelect(timing)}
              >
                <MedicationTimingTag
                  timing={timing}
                  isEnabled={isTimingSelected(timing)}
                />
              </div>
            ))}
          </div>
        </div>

        <Divider />

        {/* 약물 정보 */}
        <div>
          <h3 className="text-lg font-medium mb-4">약물 정보</h3>
          {drugList.length === 0 ? (
            <div className="bg-gray-50 p-8 rounded-lg text-center">
              <p className="text-gray-500">추가된 약물이 없습니다.</p>
              <p className="text-sm text-gray-400 mt-1">하단에서 약물을 검색하여 추가해주세요.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {drugList.map((drug, index) => (
                <Card key={index} className="relative">
                  <Button
                    type="text"
                    icon={<CloseOutlined />}
                    onClick={() => removeDrugFromList(index)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                    size="small"
                  />
                  
                  <div className="pr-8">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center">
                        <div className="w-12 h-12 bg-green-200 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-green-800">HBP</span>
                        </div>
                      </div>
                      <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center">
                        <div className="w-12 h-12 bg-green-300 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-green-800">C</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">{drug.productName}</h4>
                        <p className="text-sm text-gray-600">{drug.extraInfo}</p>
                        <p className="text-sm text-gray-500">제조사: {drug.manufacturer} | 용량: {drug.dosage}</p>
                      </div>

                      <div>
                        <h5 className="font-medium text-gray-700 mb-1">효능 및 효과</h5>
                        <p className="text-sm text-gray-600">
                          키가 커지고 체중이 줄어지며 없던 모발이 자라나고 이동속도가 증가하며 대미지가 증가하고 방어력이 증가합니다.
                        </p>
                      </div>

                      <div>
                        <h5 className="font-medium text-gray-700 mb-1">용법</h5>
                        <p className="text-sm text-gray-600">
                          키가 커지고 체중이 줄어지며 없던 모발이 자라나고 이동속도가 증가하며 대미지가 증가하고 방어력이 증가합니다.
                        </p>
                      </div>

                      <div>
                        <h5 className="font-medium text-gray-700 mb-1">복약 정보</h5>
                        <p className="text-sm text-gray-600">
                          키가 커지고 체중이 줄어지며 없던 모발이 자라나고 이동속도가 증가하며 대미지가 증가하고 방어력이 증가합니다.
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* 약물 검색 및 추가 */}
        <div>
          <Divider />
          <h3 className="text-lg font-medium mb-4">약물 검색</h3>
          <div className="space-y-3">
            <Input
              placeholder="약물을 검색하여 추가하세요..."
              value={drugSearchQuery}
              onChange={(e) => setDrugSearchQuery(e.target.value)}
              prefix={<SearchOutlined className="text-gray-400" />}
              size="large"
            />
            
            {searchResults.length > 0 && (
              <Card className="max-h-48 overflow-auto">
                <List
                  size="small"
                  dataSource={searchResults}
                  renderItem={(item) => (
                    <List.Item
                      className="cursor-pointer hover:bg-gray-50 px-3 py-2"
                      onClick={() => addDrugToList(item)}
                    >
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-gray-500">
                          {item.manufacturer} | {item.dosage}
                        </div>
                      </div>
                    </List.Item>
                  )}
                />
              </Card>
            )}
            
            <div className="text-center pt-2">
              <Button type="primary" disabled className="opacity-50">
                사진으로부터 자동 추가
              </Button>
              <p className="text-xs text-gray-400 mt-1">향후 지원 예정</p>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex justify-center gap-3 pt-4 border-t">
          <Button
            size="large"
            onClick={onClose}
            className="px-8"
          >
            취소
          </Button>
          <Button
            type="primary"
            size="large"
            onClick={handleSave}
            className="px-8"
          >
            새 처방 내역 추가
          </Button>
        </div>
      </Form>
    </div>
  );
}
