import { InfoCircleOutlined } from "@ant-design/icons";
import type { TableColumnsType } from "antd";
import { Button, Card, Divider, Table, Tooltip, Typography } from "antd";
import { useMemo, useState } from "react";
import { useMedicationSchedule } from "~/features/patient/application/hooks/usePatients";
import type { TodayMedicationSchedule } from "~/features/patient/domain/Patient";
import MedicationCheckTag from "./MedicationCheckTag";
import AddMedicationPhotoModal from "./modal/AddMedicationPhotoModal";
import DrugInfoItem from "./modal/DrugInfoItem";

const { Text, Title } = Typography;

interface MedicationItemCardProps {
  /**
   * 동일한 처방전 내의 약물들의 집합
   */
  items: TodayMedicationSchedule[];
  patientId: number;
  medicationId: number;
}

const MedicationItemCard: React.FC<MedicationItemCardProps> = ({
  items,
  patientId,
  medicationId,
}) => {
  const today = useMemo(
    () => new Intl.DateTimeFormat("ko-KR").format(new Date()),
    []
  );

  // 복용 사진 촬영 모달 관련
  const [isAddMedicationPhotoModalOpen, setIsAddMedicationPhotoModalOpen] =
    useState(false);
  const showAddMedicationPhotoModal = () => {
    setIsAddMedicationPhotoModalOpen(true);
  };

  // 설명(키워드/상세) 토글
  const [showDetail, setShowDetail] = useState(false);

  // 동일 처방 스케줄 ID로 상세 스케줄 조회 (description 표시용)
  const scheduleId = items[0]?.schedulesId;
  const { data: schedule, isLoading: scheduleLoading } = useMedicationSchedule(
    scheduleId ?? 0
  );

  return (
    <>
      <Card
        type="inner"
        title={
          <div className="flex flex-col py-2">
            <Title level={5} className="!mb-0">
              {items[0].medicationName}
            </Title>
            <Text type="secondary" style={{ fontWeight: 400 }}>
              {`${items[0].medicationDate} ~ ${items[0].medicationDate}`}
            </Text>
          </div>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-row items-center justify-between">
              <Text strong>설명</Text>
              {!scheduleLoading &&
                schedule?.description?.drug_candidates?.[0]?.description && (
                  <Button
                    type="link"
                    size="small"
                    onClick={() => setShowDetail((v) => !v)}
                  >
                    {showDetail ? "간단히 보기" : "자세히 보기"}
                  </Button>
                )}
            </div>
            {scheduleLoading ? (
              <Text type="secondary">설명을 불러오는 중...</Text>
            ) : schedule?.description?.drug_candidates?.[0]?.description ? (
              (() => {
                const desc =
                  schedule.description.drug_candidates[0].description;

                type KVRow = { key: number; name: string; value: string };
                const columns: TableColumnsType<KVRow> = [
                  { title: "키", dataIndex: "name", key: "name" },
                  { title: "값", dataIndex: "value", key: "value" },
                ];

                const keywordRows: KVRow[] = desc?.["키워드"]
                  ? Object.entries(desc["키워드"]).map(([k, v], idx) => ({
                      key: idx,
                      name: k,
                      value: String(v ?? ""),
                    }))
                  : [];

                const detailRows: KVRow[] = desc?.상세
                  ? Object.entries(desc.상세).map(([k, v], idx) => ({
                      key: idx,
                      name: k,
                      value: String(v ?? ""),
                    }))
                  : [];

                const dataSource = showDetail ? detailRows : keywordRows;

                return dataSource.length ? (
                  <Table<KVRow>
                    size="small"
                    columns={columns}
                    dataSource={dataSource}
                    pagination={false}
                    rowKey="key"
                    showHeader={false}
                  />
                ) : (
                  <Text type="secondary">설명 정보가 없어요.</Text>
                );
              })()
            ) : (
              <Text type="secondary">설명 정보가 없어요.</Text>
            )}
          </div>
          {/* 약물 정보 리스트 */}
          {schedule?.description?.drug_candidates &&
            schedule.description.drug_candidates.length > 0 && (
              <div className="flex flex-col gap-2">
                <Text strong>약물 정보</Text>
                <div className="bg-gray-50 p-6 rounded-lg space-y-3">
                  {schedule.description.drug_candidates.map(
                    (drugInfo, index) => (
                      <>
                        <DrugInfoItem
                          key={`${drugInfo.productName}-${index}`}
                          drugInfo={drugInfo}
                        />
                        {index !==
                          schedule.description.drug_candidates.length - 1 && (
                          <Divider />
                        )}
                      </>
                    )
                  )}
                </div>
              </div>
            )}
          <div className="flex flex-col gap-2">
            <div className="flex flex-row gap-2">
              <Text strong>복용 시간</Text>
              <Tooltip
                title={`복용 사진 촬영은 오늘(${today})을 기준으로 진행돼요.`}
              >
                <InfoCircleOutlined />
              </Tooltip>
            </div>
            <div className="flex flex-row flex-wrap gap-2">
              {items.map((schedule) => (
                <MedicationCheckTag
                  timing={schedule.medicationTime}
                  onClickTakePicture={showAddMedicationPhotoModal}
                  onClickPictureTaken={() => {}}
                  isCompleted={!!schedule.medicationPhotoPath}
                  photoPath={schedule.medicationPhotoPath ?? undefined}
                />
              ))}
            </div>
          </div>
        </div>
      </Card>
      <AddMedicationPhotoModal
        open={isAddMedicationPhotoModalOpen}
        onClose={() => setIsAddMedicationPhotoModalOpen(false)}
        onSaved={() => {}}
        patientId={patientId}
        medicationId={medicationId}
        scheduleId={scheduleId}
      />
    </>
  );
};

export default MedicationItemCard;
