import { CalendarOutlined } from "@ant-design/icons";
import { Modal, Typography } from "antd";
import type { AllSchedules } from "~/features/hospital/domain/Hospital";

const { Text } = Typography;

interface ConsultationDetailModalProps {
  consultation: AllSchedules | null;
  open: boolean;
  onCancel: () => void;
  title?: string;
}

export default function ConsultationDetailModal({
  consultation,
  open,
  onCancel,
  title = "진료 내용 요약",
}: ConsultationDetailModalProps) {
  if (!consultation) return null;

  return (
    <Modal
      title={
        <div className="flex items-center space-x-2">
          <CalendarOutlined className="text-blue-500" />
          <span>{title}</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      footer={null}
      width={600}
      destroyOnHidden
    >
      <div className="p-4">
        <div className="space-y-4">
          <div>
            <Text strong className="text-lg">
              {consultation.title}
            </Text>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Text type="secondary">진료 분류</Text>
              <div className="mt-1">
                <Text>{consultation.classification || "기타"}</Text>
              </div>
            </div>

            <div>
              <Text type="secondary">진료 상태</Text>
              <div className="mt-1">
                <Text>
                  {consultation.status === "CONDUCTED"
                    ? "완료"
                    : consultation.status === "PENDING"
                    ? "예정"
                    : "취소"}
                </Text>
              </div>
            </div>
          </div>

          <div>
            <Text type="secondary">진료 내용</Text>
            <div className="mt-1 p-3 bg-gray-50 rounded">
              <Text>{consultation.content}</Text>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Text type="secondary">진료 시작</Text>
              <div className="mt-1">
                <Text>
                  {consultation.startedAt.toLocaleDateString()}{" "}
                  {consultation.startedAt.toLocaleTimeString()}
                </Text>
              </div>
            </div>

            <div>
              <Text type="secondary">진료 종료</Text>
              <div className="mt-1">
                <Text>
                  {consultation.endedAt.toLocaleDateString()}{" "}
                  {consultation.endedAt.toLocaleTimeString()}
                </Text>
              </div>
            </div>
          </div>

          {consultation.hospitalName && (
            <div>
              <Text type="secondary">병원명</Text>
              <div className="mt-1">
                <Text>{consultation.hospitalName}</Text>
              </div>
            </div>
          )}

          {consultation.doctorName && (
            <div>
              <Text type="secondary">담당 의사</Text>
              <div className="mt-1">
                <Text>{consultation.doctorName}</Text>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
