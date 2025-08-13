import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import type { PatientList } from "../../../features/patient/domain/Patient";

interface RegisteredPatientItemProps extends PatientList {}

export default function RegisteredPatientItem({
  senior,
  content,
  levelText,
  lastHospitalVisit,
}: RegisteredPatientItemProps) {
  const getStatusIcon = () => {
    switch (levelText) {
      case "위험":
        return <ExclamationCircleOutlined className="text-red-500 text-lg" />;
      case "주의":
        return <WarningOutlined className="text-yellow-500 text-lg" />;
      case "양호":
        return <CheckCircleOutlined className="text-green-500 text-lg" />;
      default:
        return <WarningOutlined className="text-yellow-500 text-lg" />;
    }
  };

  const getStatusText = () => {
    switch (levelText) {
      case "위험":
        return "위험";
      case "주의":
        return "주의요망";
      case "양호":
        return "양호";
      default:
        return "정보 없음";
    }
  };

  console.log(senior);

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-gray-900">{senior.name}</span>
        </div>
        <p className="text-sm text-gray-600">
          {senior.note || "주의 사항 요약"}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {getStatusIcon()}
        <span className="text-sm font-medium text-gray-700">
          {getStatusText()}
        </span>
      </div>
    </div>
  );
}
