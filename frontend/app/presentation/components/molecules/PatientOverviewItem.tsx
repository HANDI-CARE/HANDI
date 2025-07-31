import {
  ExclamationCircleOutlined,
  WarningOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import { Card } from "../atoms";

interface PatientOverviewItemProps {
  name: string;
  age: number;
  diagnosis: string;
  lastVisit: string;
  status: "위험" | "주의" | "양호";
  onStatusClick?: () => void;
  patientId: string;
}

const statusIcon = {
  위험: (
    <ExclamationCircleOutlined style={{ color: "#ef4444", fontSize: "20px" }} />
  ),
  주의: <WarningOutlined style={{ color: "#eab308", fontSize: "20px" }} />,
  양호: <CheckCircleOutlined style={{ color: "#22c55e", fontSize: "20px" }} />,
};

const statusLabel = {
  위험: "위험",
  주의: "주의",
  양호: "양호",
};

export default function PatientOverviewItem({
  name,
  age,
  diagnosis,
  lastVisit,
  status,
  onStatusClick,
  patientId,
}: PatientOverviewItemProps) {
  const handleCardClick = () => {
    window.location.href = `/nurse/patients/${patientId}/`;
  };

  const handleStatusClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    onStatusClick?.();
  };

  return (
    <Card
      className="mb-2 h-[120px] cursor-pointer transition-colors"
      styles={{ body: { backgroundColor: "#f9fafb", height: "100%" } }}
      hoverable
      onClick={handleCardClick}
    >
      <div className="flex items-center justify-between w-full flex-1 h-full">
        <div>
          <div className="font-semibold">{name}</div>
          <div className="text-gray-600 text-sm">
            {age}세 · {diagnosis}
          </div>
          <div className="text-gray-500 text-sm">최근 진료: {lastVisit}</div>
        </div>
        <div className="flex flex-col items-end justify-between h-full">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              window.location.href = `/nurse/patients/${patientId}/`;
            }}
            className="text-blue-500 text-xs hover:text-blue-700 hover:underline mb-1"
          >
            환자 상세보기
          </a>
          <div
            className="flex flex-col items-center cursor-pointer group"
            onClick={handleStatusClick}
          >
            {statusIcon[status]}
            <span className="text-xs text-gray-400 group-hover:underline mt-1">
              {statusLabel[status]}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
