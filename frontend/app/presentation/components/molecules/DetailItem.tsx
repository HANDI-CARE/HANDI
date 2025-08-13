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
    <div className="border border-gray-200 rounded-lg p-3 bg-white">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base font-semibold text-gray-900">
              {item.senior.name}
            </span>
          </div>
          {renderAdditionalInfo && (
            <div className="space-y-1">
              {renderAdditionalInfo(item)}
            </div>
          )}
        </div>
        
        <div className="flex flex-col items-end h-full">
          <div className="text-gray-600 text-base font-bold">
            {dayjs(item.meetingTime).format("HH:mm")}
          </div>
          
          {/* 버튼들을 맨 아래에 배치 */}
          <div className="flex flex-col gap-2">
            <Link to={`/nurse/patients/${item.senior.id}`}>
              <Button type="primary" size="small" className="px-3 py-1 text-xs">
                {primaryButtonText}
              </Button>
            </Link>
            {secondaryButtonText === "일정 수정하기"&& (
              <Link to={`/nurse/consultation-schedules`}>
              <Button type="primary" size="small" className="px-3 py-1 text-xs">
                  {secondaryButtonText}
                </Button>
              </Link>
            )}
            {secondaryButtonText === "상담 관리페이지" && (
              <Link to={`/nurse/consultation`}>
                <Button type="primary" size="small" className="px-3 py-1 text-xs">
                  {secondaryButtonText}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
