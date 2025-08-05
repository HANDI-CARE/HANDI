import { Card, Spin, Tooltip, Typography } from "antd";
import type { MedicationItem } from "~/features/patient/domain/MedicationItem";
import MedicineTimingCard from "./MedicineTimingCard";
import { InfoCircleOutlined } from "@ant-design/icons";
import { useMemo } from "react";

const { Text } = Typography;

interface MedicationItemCardProps {
  item: MedicationItem;
}

const MedicationItemCard: React.FC<MedicationItemCardProps> = ({ item }) => {
  const today = useMemo(
    () => new Intl.DateTimeFormat("ko-KR").format(new Date()),
    []
  );

  return (
    <Card
      type="inner"
      title={
        <div className="flex flex-col py-2">
          <Text strong>{item.name}</Text>
          <Text type="secondary" style={{ fontWeight: 400 }}>
            {`${item.startDate.toLocaleDateString()} ~ ${item.endDate.toLocaleDateString()}`}
          </Text>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-row gap-2">
            <Text strong>복용 시 주의사항</Text>
            <Tooltip title="AI를 이용해 공식 정보를 기반으로 생성된 내용이에요! 단순히 참고만 하고, 중요한 내용은 반드시 의사나 약사와 상담하세요.">
              <InfoCircleOutlined />
            </Tooltip>
          </div>
          {item.description ? (
            <Text>{item.description}</Text>
          ) : (
            <div className="flex items-center gap-2">
              <Spin size="small" />
              <Text type="secondary">
                주의사항을 자동으로 생성하고 있어요. 잠시 후 다시 확인해주세요.
              </Text>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Text strong>약물 정보</Text>
          {item.info ? (
            <Text>{item.info}</Text>
          ) : (
            <div className="flex items-center gap-2">
              <Spin size="small" />
              <Text type="secondary">
                약물 정보를 자동으로 생성하고 있어요. 잠시 후 다시 확인해주세요.
              </Text>
            </div>
          )}
        </div>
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
            {item.schedule.map((schedule) => (
              <MedicineTimingCard
                timing={schedule}
                onClickTakePicture={() => {}}
                onClickPictureTaken={() => {}}
                isCompleted={item.takenSchedules.includes(schedule)}
              />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default MedicationItemCard;
