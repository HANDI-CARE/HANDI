import type { ColumnsType } from "antd/es/table";
import type { SeniorEmployeeWithObservationRecord } from "../../../features/patient/domain/Patient";

export const getSeniorEmployeeTableColumns = (): ColumnsType<SeniorEmployeeWithObservationRecord> => {
  return [
    {
      title: "이름",
      dataIndex: "name",
      key: "name",
      width: 100,
      render: (name: string, record) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{name}</span>
          <span className="text-xs text-gray-500">({record.age}세)</span>
        </div>
      ),
    },
    {
      title: "성별",
      dataIndex: "gender",
      key: "gender",
      width: 80,
      render: (gender: string) => (
        <span className={`px-2 py-1 rounded text-xs ${
          gender === "MALE" ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"
        }`}>
          {gender === "MALE" ? "남성" : "여성"}
        </span>
      ),
    },
    {
      title: "입원일",
      dataIndex: "admissionDate",
      key: "admissionDate",
      width: 120,
      render: (date: Date) => date.toLocaleDateString("ko-KR"),
    },
    {
      title: "상태",
      key: "status",
      width: 100,
      render: (_, record) => {
        const level = record.observationRecord?.level;
        if (!level) {
          return (
            <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-800">
              정보 없음
            </span>
          );
        }
        
        const statusConfig = {
          HIGH: { text: "위험", className: "bg-red-100 text-red-800" },
          MEDIUM: { text: "주의", className: "bg-yellow-100 text-yellow-800" },
          LOW: { text: "양호", className: "bg-green-100 text-green-800" },
        };
        
        const config = statusConfig[level as keyof typeof statusConfig] || statusConfig.MEDIUM;
        
        return (
          <span className={`px-2 py-1 rounded text-xs ${config.className}`}>
            {config.text}
          </span>
        );
      },
    },
    {
      title: "최근 관찰일지",
      key: "observationRecord",
      width: 200,
      render: (_, record) => {
        if (!record.observationRecord) {
          return <span className="text-gray-400 text-sm">관찰일지 없음</span>;
        }
        
        return (
          <div className="space-y-1">
            <div className="text-xs text-gray-600">
              {record.observationRecord.createdAt.toLocaleDateString("ko-KR")}
            </div>
            <div className="text-xs text-gray-800 line-clamp-2" style={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {record.observationRecord.content}
            </div>
          </div>
        );
      },
    },
    {
      title: "참고사항",
      dataIndex: "note",
      key: "note",
      width: 150,
      render: (note: string) => (
        <span className="text-sm text-gray-600 line-clamp-2" style={{
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {note}
        </span>
      ),
    },
    {
      title: "조직",
      dataIndex: "organizationName",
      key: "organizationName",
      width: 120,
      render: (name: string) => (
        <span className="text-sm text-gray-600">{name}</span>
      ),
    },
  ];
};
