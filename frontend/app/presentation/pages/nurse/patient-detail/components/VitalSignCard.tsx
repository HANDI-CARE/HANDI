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
import type { VitalSign } from "~/features/patient/domain/VitalSign";

type VitalSignDataKey =
  | "systolic"
  | "diastolic"
  | "bloodGlucose"
  | "temperature";

interface VitalSignCardProps {
  records: VitalSign[];
  dataKey: VitalSignDataKey[];
  title: string | ReactNode;
  lineColor?: string;
}

const VitalSignCard: React.FC<VitalSignCardProps> = ({
  records,
  dataKey,
  title,
  lineColor = "#1890ff",
}) => {
  const range = useMemo(() => {
    // 여러 dataKey의 값들 중 제일 큰 것과 작은 것으로 계산
    const allValues = records.flatMap((record) =>
      dataKey.map((key) => record[key])
    );
    const min = Math.min(
      ...allValues.filter((value) => value !== undefined && value !== null)
    );
    const max = Math.max(
      ...allValues.filter((value) => value !== undefined && value !== null)
    );
    const diff = max - min;
    const margin = diff * 0.8;
    return { min: min - margin, max: max + margin };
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
            dataKey="updatedAt"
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
          {dataKey.map((key) => (
            <Line
              key={key}
              dataKey={key}
              stroke={lineColor}
              strokeWidth={2}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VitalSignCard;
