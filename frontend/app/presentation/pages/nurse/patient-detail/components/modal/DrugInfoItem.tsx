import { CloseOutlined } from "@ant-design/icons";
import { Typography } from "antd";
import type { DrugInfo } from "~/features/drug/application/domain/DrugInfo";

const { Text, Title } = Typography;

interface DrugInfoItemProps {
  drugInfo: DrugInfo;
  onRemove?: () => void;
}

export default function DrugInfoItem({
  drugInfo,
  onRemove,
}: DrugInfoItemProps) {
  return (
    <div className="flex flex-row gap-4 items-start">
      <img
        src={drugInfo.image}
        alt={drugInfo.productName}
        className="w-36 md:w-42 lg:w-48 rounded-lg"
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
      {onRemove && <CloseOutlined onClick={onRemove} />}
    </div>
  );
}
