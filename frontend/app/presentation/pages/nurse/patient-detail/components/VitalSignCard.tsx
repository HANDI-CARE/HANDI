import { Tooltip, Typography } from "antd";
import { useMemo, type ReactNode } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

type VitalSignDataKey = "bloodPressure" | "bloodSugar" | "temperature";

export interface VitalSignRecord {
  date: Date;
  bloodPressure: number;
  bloodSugar: number;
  temperature: number;
}

interface VitalSignCardProps {
  records: VitalSignRecord[];
  dataKey: VitalSignDataKey;
  title: string | ReactNode;
  lineColor?: string;
}

/**
 * 정상 혈압 범위
 *
 * 활력 징후를 표시할 때 차트의 범위를 이 값으로 잡고,
 * 최저값이나 최고값이 범위를 벗어날 경우 해당 값까지로 범위를 확대.
 */
const normalVitalSignRange: Record<
  VitalSignDataKey,
  { min: number; max: number }
> = {
  bloodPressure: {
    min: 80,
    max: 120,
  },
  bloodSugar: {
    min: 80,
    max: 140,
  },
  temperature: {
    min: 36,
    max: 37.5,
  },
};

const VitalSignCard: React.FC<VitalSignCardProps> = ({
  records,
  dataKey,
  title,
  lineColor = "#1890ff",
}) => {
  const range = useMemo(() => {
    const min = Math.min(...records.map((record) => record[dataKey]));
    const max = Math.max(...records.map((record) => record[dataKey]));
    return {
      min: Math.min(min, normalVitalSignRange[dataKey].min),
      max: Math.max(max, normalVitalSignRange[dataKey].max),
    };
  }, [records, dataKey]);

  return (
    <div className="text-center outline-none">
      {typeof title === "string" ? (
        <Typography.Title level={4} className="mb-2 ">
          {title}
        </Typography.Title>
      ) : (
        title
      )}
      <ResponsiveContainer width="100%" height={256}>
        <LineChart data={records} style={{ outline: "none" }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={(value: Date) =>
              value.toLocaleDateString("ko-KR", {
                month: "short",
                day: "numeric",
              })
            }
            stroke="#8c8c8c"
            strokeWidth={0.5}
          />
          <YAxis
            domain={[range.min, range.max]}
            stroke="#8c8c8c"
            strokeWidth={0.5}
          />
          <Tooltip />
          <Line dataKey={dataKey} stroke={lineColor} strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VitalSignCard;
