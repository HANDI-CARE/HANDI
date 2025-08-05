import { blue, orange, red } from "@ant-design/colors";
import {
  CalendarOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { Button, Input, Radio, Typography } from "antd";
import { useRef, useState } from "react";
import type { ObservationRecord } from "~/features/patient/domain/ObservationRecord";

const { Text } = Typography;
const { TextArea } = Input;

type RecordType = "normal" | "warning" | "danger";

type RecordPreset = {
  [key in RecordType]: {
    text: string;
    color: string;
    icon: React.ReactNode;
  };
};

const recordPreset: RecordPreset = {
  normal: {
    text: "보통",
    color: blue[5],
    icon: <FileTextOutlined />,
  },
  warning: {
    text: "경고",
    color: orange[5],
    icon: <WarningOutlined />,
  },
  danger: {
    text: "위험",
    color: red[5],
    icon: <ExclamationCircleOutlined />,
  },
};

interface ObservationRecordDetailProps {
  record: ObservationRecord;
  onSave?: (updatedRecord: ObservationRecord) => void;
  onCancel?: () => void;
}

export default function ObservationRecordDetail({
  record: initialRecord,
  onSave,
  onCancel,
}: ObservationRecordDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const originalRecordRef = useRef<ObservationRecord>(undefined);
  const [record, setRecord] = useState(initialRecord);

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

  const handleEdit = () => {
    setIsEditing(true);
    originalRecordRef.current = record;
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (!originalRecordRef.current) {
      throw new Error("originalRecordRef.current is undefined");
    }
    setRecord(originalRecordRef.current);
    originalRecordRef.current = undefined;
  };

  const handleSave = () => {
    // TODO: save 구현
    if (onSave) {
      onSave(record);
    }

    setIsEditing(false);
  };

  const handleTypeSelect = (selectedType: "normal" | "warning" | "danger") => {
    if (isEditing) {
      setRecord({
        ...record,
        type: selectedType,
      });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* 마지막 저장 날짜 정보 */}
      <div className="flex items-center space-x-2 bg-gray-50 p-4 rounded-lg">
        <CalendarOutlined className="text-gray-500" />
        <Text className="flex flex-1" strong>{`마지막 저장: ${formatDate(
          record.timestamp
        )}`}</Text>
        <div
          className={`px-2.5 py-0.5 rounded-md`}
          style={{
            backgroundColor: recordPreset[record.type].color,
          }}
        >
          <Text>
            <span className="text-white">{recordPreset[record.type].text}</span>
          </Text>
        </div>
      </div>
      {/* 특이 사항 입력 */}
      <div className="flex flex-col gap-2">
        <Text strong className="text-base">
          특이 사항
        </Text>

        {!isEditing ? (
          <Text>{record.content}</Text>
        ) : (
          <TextArea
            value={record.content}
            onChange={(e) =>
              setRecord({
                ...record,
                content: e.target.value,
              })
            }
            placeholder="보호자나 간호사가 알아야 할 특이 사항을 입력해주세요."
            rows={6}
            disabled={!isEditing}
            className="resize-none"
          />
        )}
      </div>

      {/* 기록 유형 선택 */}
      {isEditing && (
        <div className="flex flex-row gap-2">
          <Radio.Group
            value={record.type}
            onChange={(e) => handleTypeSelect(e.target.value)}
            disabled={!isEditing}
            className="flex flex-row gap-2"
          >
            {(["normal", "warning", "danger"] as const).map((type) => (
              <Radio.Button key={type} value={type}>
                <div className="flex flex-row gap-2 items-center">
                  <span
                    style={{
                      color: recordPreset[type].color,
                    }}
                  >
                    {recordPreset[type].icon}
                  </span>
                  <Text>{recordPreset[type].text}</Text>
                </div>
              </Radio.Button>
            ))}
          </Radio.Group>
        </div>
      )}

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
            <Button onClick={onCancel}>닫기</Button>
            <Button type="primary" onClick={handleEdit}>
              수정
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
