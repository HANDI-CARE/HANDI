import { MessageOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { Card } from "../atoms";
import type { AllSchedules } from "~/features/hospital/domain/Hospital";

interface ConsultationScheduleItemProps {
  consultation: AllSchedules;
}

export default function ConsultationScheduleItem({
  consultation,
}: ConsultationScheduleItemProps) {
  const formattedDate = dayjs(consultation.meetingTime).format("YYYY-MM-DD");
  const formattedTime = dayjs(consultation.meetingTime).format("HH:mm");

  return (
    <Card
      className="mb-2 h-[120px] transition-colors"
      styles={{ body: { backgroundColor: "#f9fafb", height: "100%" } }}
    >
      <div className="flex justify-between items-start h-full">
        <div className="flex items-start gap-2">
          <MessageOutlined style={{ fontSize: "20px", marginTop: 4 }} />
          <div>
            <div className="font-semibold">{consultation.senior.name}</div>
            <div className="text-gray-500 text-sm">{consultation.title}</div>
            <div className="text-gray-400 text-xs">
              보호자: {consultation.guardian.name}
            </div>
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold">{formattedDate}</div>
          <div className="font-semibold">{formattedTime}</div>
        </div>
      </div>
    </Card>
  );
}
