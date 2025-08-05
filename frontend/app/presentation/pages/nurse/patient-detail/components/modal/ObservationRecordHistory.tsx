import { FileTextOutlined } from "@ant-design/icons";
import { Empty, Modal, Pagination, Spin, Typography } from "antd";
import { useEffect, useMemo, useState } from "react";
import { usePatientObservationRecords } from "~/features/patient/application/hooks/usePatients";
import type { ObservationRecord } from "~/features/patient/domain/ObservationRecord";
import ObservationRecordCard from "../ObservationRecordCard";
import ObservationRecordDetail from "./ObservationRecordDetail";

const { Title, Text } = Typography;

interface ObservationRecordHistoryProps {
  patientId: number;
  onCancel?: () => void;
}

export default function ObservationRecordHistory({
  patientId,
  onCancel,
}: ObservationRecordHistoryProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedRecord, setSelectedRecord] =
    useState<ObservationRecord | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  // 기존 페이지에서 다른 페이지로 이동하여 로딩중일 때,
  // 로딩 스피너 밑에 깔아둘 기존 페이지의 항목들을 임시 저장
  const [cachedRecords, setCachedRecords] = useState<ObservationRecord[]>([]);

  const filters = useMemo(
    () => ({
      page: currentPage,
      size: pageSize,
    }),
    [currentPage, pageSize]
  );

  const { data: records, isLoading } = usePatientObservationRecords(
    patientId,
    filters
  );

  // 페이지네이션 계산
  // TODO: 공통 페이지 응답 구현 후 제거
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const currentRecords = records?.slice(startIndex, endIndex) ?? [];

  const handlePageChange = (page: number, size?: number) => {
    setCachedRecords([...currentRecords]);
    console.log([...cachedRecords]);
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

  // 최초 모달 실행 시 데이터
  useEffect(() => {
    handlePageChange(1);
  }, []);

  const recordsToDisplay = isLoading ? cachedRecords : currentRecords;

  return (
    <Spin spinning={isLoading}>
      <div className="w-full">
        {/* 관찰 일지 목록 */}
        <div className="space-y-4">
          {/* 관찰 일지 카드 목록 */}
          {!recordsToDisplay?.length ? (
            <Empty />
          ) : (
            <div className="flex flex-col gap-4">
              {recordsToDisplay.map((record) => (
                <ObservationRecordCard
                  key={record.id}
                  record={record}
                  onClick={() => handleRecordClick(record)}
                  ellipsis={true}
                />
              ))}
            </div>
          )}

          {/* 페이지네이션 */}
          <div className="flex justify-center mt-6">
            <Pagination
              current={currentPage}
              total={records?.length || 0}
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
          footer={null}
          width={600}
          destroyOnHidden
        >
          {selectedRecord && (
            <ObservationRecordDetail
              patientId={patientId}
              record={selectedRecord}
              onClose={handleCloseDetail}
            />
          )}
        </Modal>
      </div>
    </Spin>
  );
}
