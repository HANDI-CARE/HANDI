import { Card, Typography, Input, Button, Space } from "antd";
import {
  CalendarOutlined,
  FileTextOutlined,
  ExclamationCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { useState } from "react";
import type { ObservationRecord } from "~/features/patient/domain/ObservationRecord";

const { Text } = Typography;
const { TextArea } = Input;

interface ObservationRecordDetailProps {
  record: ObservationRecord;
  onSave?: (updatedRecord: ObservationRecord) => void;
}

export default function ObservationRecordDetail({
  record,
  onSave,
}: ObservationRecordDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(record.content);
  const [type, setType] = useState(record.type);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "normal":
        return "보통";
      case "warning":
        return "경고";
      case "danger":
        return "위험";
      default:
        return "보통";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "normal":
        return "bg-blue-500 text-white";
      case "warning":
        return "bg-yellow-500 text-white";
      case "danger":
        return "bg-red-500 text-white";
      default:
        return "bg-blue-500 text-white";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "normal":
        return <FileTextOutlined />;
      case "warning":
        return <WarningOutlined />;
      case "danger":
        return <ExclamationCircleOutlined />;
      default:
        return <FileTextOutlined />;
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setContent(record.content);
    setType(record.type);
  };

  const handleSave = () => {
    const updatedRecord: ObservationRecord = {
      ...record,
      content,
      type,
    };

    if (onSave) {
      onSave(updatedRecord);
    }

    setIsEditing(false);
  };

  const handleTypeSelect = (selectedType: "normal" | "warning" | "danger") => {
    if (isEditing) {
      setType(selectedType);
    }
  };

  return (
    <div className="space-y-6">
      {/* 헤더 정보 */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-2">
            <CalendarOutlined className="text-gray-500" />
            <Text strong>{formatDate(record.timestamp)}</Text>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(
              type
            )}`}
          >
            {getTypeLabel(type)}
          </div>
        </div>
      </div>

      {/* 특이 사항 입력 */}
      <div className="space-y-4">
        <div>
          <Text strong className="text-base">
            특이 사항
          </Text>
        </div>

        <TextArea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="보호자나 간호사가 알아야 할 특이 사항을 입력해주세요."
          rows={6}
          disabled={!isEditing}
          className="resize-none"
        />
      </div>

      {/* 기록 유형 선택 */}
      <div className="space-y-3">
        <Text strong className="text-base">
          기록 유형
        </Text>

        <div className="flex space-x-2">
          {(["normal", "warning", "danger"] as const).map((recordType) => (
            <Button
              key={recordType}
              type={type === recordType ? "primary" : "default"}
              icon={getTypeIcon(recordType)}
              onClick={() => handleTypeSelect(recordType)}
              disabled={!isEditing}
              className={`flex items-center space-x-2 ${
                type === recordType
                  ? getTypeColor(recordType)
                  : "bg-white border-gray-300 text-gray-700 hover:border-gray-400"
              }`}
            >
              {getTypeLabel(recordType)}
            </Button>
          ))}
        </div>
      </div>

      {/* Footer 버튼 */}
      <div className="flex justify-end space-x-2 pt-4">
        {isEditing ? (
          <>
            <Button onClick={handleCancel}>취소</Button>
            <Button type="primary" onClick={handleSave}>
              저장
            </Button>
          </>
        ) : (
          <>
            <Button onClick={() => {}}>닫기</Button>
            <Button type="primary" onClick={handleEdit}>
              수정
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
