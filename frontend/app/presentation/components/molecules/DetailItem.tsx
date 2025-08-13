import { Button, Space } from "antd";
import dayjs from "dayjs";
import type { AllSchedules } from "../../../features/hospital/domain/Hospital";
import { Link } from "react-router";


interface DetailItemProps {
  item: AllSchedules;
  renderAdditionalInfo?: (item: AllSchedules) => React.ReactNode;
  primaryButtonText?: string;
  secondaryButtonText?: string;
}

export default function DetailItem({
  item,
  renderAdditionalInfo,
  primaryButtonText,
  secondaryButtonText,
}: DetailItemProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-base font-semibold text-gray-900">
              {item.senior.name}
            </span>
          </div>
          {renderAdditionalInfo && renderAdditionalInfo(item)}
        </div>
        <div className="text-right ml-3">
          <div className="text-gray-600 text-base font-medium">
            {dayjs(item.meetingTime).format("HH:mm")}
          </div>
        </div>
      </div>
      <Space size="small" className="w-full justify-between">
        <Link to={`/nurse/patients/${item.senior.id}`}>
          <Button type="primary" size="small" className="px-4">
            {primaryButtonText}
          </Button>
        </Link>
        <Link to={`/nurse/consultation`}>
          <Button type="primary" size="small" className="px-4">
            {secondaryButtonText}
          </Button>
        </Link>
      </Space>
    </div>
  );
}
