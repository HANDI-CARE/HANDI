import { InfoCircleOutlined } from "@ant-design/icons";
import { Card, Tooltip, Typography } from "antd";
import { useMemo, useState } from "react";
import type { TodayMedicationSchedule } from "~/features/patient/domain/Patient";
import MedicationCheckTag from "./MedicationCheckTag";
import AddMedicationPhotoModal from "./modal/AddMedicationPhotoModal";

const { Text, Title } = Typography;

interface MedicationItemCardProps {
  /**
   * 동일한 처방전 내의 약물들의 집합
   */
  items: TodayMedicationSchedule[];
  patientId: number;
}

const MedicationItemCard: React.FC<MedicationItemCardProps> = ({
  items,
  patientId,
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
            <div className="flex flex-row gap-2">
              <Text strong>복용 시간</Text>
              <Tooltip
                title={`복용 사진 촬영은 오늘(${today})을 기준으로 진행돼요.`}
              >
                <InfoCircleOutlined />
              </Tooltip>
            </div>
            <div className="flex flex-row flex-wrap gap-2">
              {items.map((schedule) => {
                console.log(schedule.medicationPhotoPath);
                return (
                  <MedicationCheckTag
                    timing={schedule.medicationTime}
                    onClickTakePicture={showAddMedicationPhotoModal}
                    onClickPictureTaken={() => {}}
                    isCompleted={!!schedule.medicationPhotoPath}
                    photoPath={schedule.medicationPhotoPath ?? undefined}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </Card>
      <AddMedicationPhotoModal
        open={isAddMedicationPhotoModalOpen}
        onClose={() => setIsAddMedicationPhotoModalOpen(false)}
        onSaved={() => {}}
        patientId={patientId}
      />
    </>
  );
};

export default MedicationItemCard;
