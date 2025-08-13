import { BuildOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import type { AllSchedules } from "../../../features/hospital/domain/Hospital";
import { Card } from "../atoms";

interface HospitalScheduleItemProps {
  hospital: AllSchedules;
}

export default function HospitalScheduleItem({
  hospital,
}: HospitalScheduleItemProps) {
  return (
    <Card
      className="mb-2 h-[100px] transition-colors"
      styles={{ body: { backgroundColor: "#f9fafb", height: "100%" } }}
    >
      <div className="flex justify-between items-start h-full">
        <div className="flex items-start gap-2">
          <BuildOutlined style={{ fontSize: "20px", marginTop: 4 }} />
          <div className="flex-1">
            <div className="text-lg font-bold text-gray-800 mb-1">
              {hospital.senior.name}
            </div>
            <div className="text-gray-600 text-sm">
              {hospital.hospitalName} {hospital.classification}
            </div>
          </div>
        </div>
        <div className="text-right text-xs text-gray-500">
          <div className="font-bold text-[10px] lg:text-[18px] leading-none mt-8">
            {dayjs(hospital.meetingTime).format("M월 D일")}
          </div>
        </div>
      </div>
    </Card>
  );
}
