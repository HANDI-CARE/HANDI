import {
  Button,
  Modal,
  Pagination,
  Space,
  Typography,
  Card,
  Divider,
} from "antd";
import { useEffect, useState } from "react";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import ObservationRecordCard from "./ObservationRecordCard";
import ObservationRecordDetail from "./ObservationRecordDetail";
import type { ObservationRecord } from "~/features/patient/domain/ObservationRecord";

const { Title, Text } = Typography;

interface ObservationRecordHistoryProps {
  records?: ObservationRecord[];
}

// 임시 데이터 (실제로는 props로 받거나 API에서 가져올 예정)
const mockRecords: ObservationRecord[] = [
  {
    id: "1",
    content:
      "환자 상태 양호. 혈압 120/80, 맥박 72회/분. 식사량 정상, 수면 패턴 안정적.",
    timestamp: "2024-01-15 14:30:00",
    type: "normal",
  },
  {
    id: "2",
    content: "체온 37.8도로 약간 상승. 감기 증상 의심. 의사 상담 필요.",
    timestamp: "2024-01-14 16:45:00",
    type: "warning",
  },
  {
    id: "3",
    content: "혈압 160/95로 급격히 상승. 두통 호소. 즉시 의료진 호출.",
    timestamp: "2024-01-13 09:15:00",
    type: "danger",
  },
  {
    id: "4",
    content: "복용 약물 부작용 없음. 혈당 수치 정상 범위 유지.",
    timestamp: "2024-01-12 11:20:00",
    type: "normal",
  },
  {
    id: "5",
    content: "야간 수면 중 호흡 곤란 증상. 산소포화도 92%로 저하.",
    timestamp: "2024-01-11 23:30:00",
    type: "warning",
  },
  {
    id: "6",
    content: "복통 심화. 복부 압통 양성. 외과 상담 요청.",
    timestamp: "2024-01-10 15:45:00",
    type: "danger",
  },
  {
    id: "7",
    content: "정기 검사 결과 양호. 모든 지표 정상 범위.",
    timestamp: "2024-01-09 10:00:00",
    type: "normal",
  },
  {
    id: "8",
    content: "식욕 부진 지속. 영양사 상담 후 식단 조정.",
    timestamp: "2024-01-08 13:20:00",
    type: "warning",
  },
  {
    id: "9",
    content:
      "환자 상태 양호. 혈압 120/80, 맥박 72회/분. 식사량 정상, 수면 패턴 안정적.",
    timestamp: "2024-01-15 14:30:00",
    type: "normal",
  },
  {
    id: "10",
    content: "체온 37.8도로 약간 상승. 감기 증상 의심. 의사 상담 필요.",
    timestamp: "2024-01-14 16:45:00",
    type: "warning",
  },
  {
    id: "11",
    content: "혈압 160/95로 급격히 상승. 두통 호소. 즉시 의료진 호출.",
    timestamp: "2024-01-13 09:15:00",
    type: "danger",
  },
  {
    id: "12",
    content: "복용 약물 부작용 없음. 혈당 수치 정상 범위 유지.",
    timestamp: "2024-01-12 11:20:00",
    type: "normal",
  },
  {
    id: "13",
    content: "야간 수면 중 호흡 곤란 증상. 산소포화도 92%로 저하.",
    timestamp: "2024-01-11 23:30:00",
    type: "warning",
  },
  {
    id: "14",
    content: "복통 심화. 복부 압통 양성. 외과 상담 요청.",
    timestamp: "2024-01-10 15:45:00",
    type: "danger",
  },
  {
    id: "15",
    content: "정기 검사 결과 양호. 모든 지표 정상 범위.",
    timestamp: "2024-01-09 10:00:00",
    type: "normal",
  },
  {
    id: "16",
    content: "식욕 부진 지속. 영양사 상담 후 식단 조정.",
    timestamp: "2024-01-08 13:20:00",
    type: "warning",
  },
];

export default function ObservationRecordHistory({
  records = mockRecords,
}: ObservationRecordHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedRecord, setSelectedRecord] =
    useState<ObservationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // 페이지네이션 계산
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentRecords = records.slice(startIndex, endIndex);

  const handlePageChange = (page: number, size?: number) => {
    setCurrentPage(page);
    if (size) {
      setPageSize(size);
    }
  };

  const handleRecordClick = (record: ObservationRecord) => {
    setSelectedRecord(record);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDetailModalOpen(false);
    setSelectedRecord(null);
  };

  return (
    <div className="w-full">
      {/* 관찰 일지 목록 */}
      <div className="space-y-4">
        {/* 관찰 일지 카드 목록 */}
        <div className="flex flex-col gap-4">
          {currentRecords.map((record) => (
            <ObservationRecordCard
              key={record.id}
              record={record}
              onClick={() => handleRecordClick(record)}
              ellipsis={true}
            />
          ))}
        </div>

        {/* 페이지네이션 */}
        <div className="flex justify-center mt-6">
          <Pagination
            current={currentPage}
            total={records.length}
            pageSize={pageSize}
            onChange={handlePageChange}
          />
        </div>
      </div>

      {/* 상세 보기 모달 */}
      <Modal
        title={
          <div className="flex items-center space-x-2">
            <FileTextOutlined className="text-blue-500" />
            <span>관찰 일지 상세</span>
          </div>
        }
        open={isDetailModalOpen}
        onCancel={handleCloseDetail}
        footer={[
          <Button key="back" onClick={handleCloseDetail}>
            닫기
          </Button>,
        ]}
        width={600}
        destroyOnClose
      >
        {selectedRecord && (
          <ObservationRecordDetail
            record={selectedRecord}
            onSave={(updatedRecord) => {
              // TODO: 저장 로직 구현
              console.log("저장된 기록:", updatedRecord);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
