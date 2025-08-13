import { Badge as AntBadge } from "antd";
import type { AllSchedules } from "../../../features/hospital/domain/Hospital";

interface CalendarItemProps {
  item: AllSchedules;
  isSelected?: boolean;
}

export default function CalendarItem({
  item,
  isSelected
}: CalendarItemProps) {
  return (
    <AntBadge
      status="processing"
      text={<span className="text-xs">{item.senior.name}</span>}
    />
  );
}
