import { CalendarOutlined, CheckOutlined } from "@ant-design/icons";
import { Button, Card, Typography } from "antd";
import React from "react";

import { gray, green } from "@ant-design/colors";
import { useNavigate } from "react-router";
import type { ConsultationRecord } from "~/features/patient/domain/ConsultationRecord";

const { Text } = Typography;

interface ConsultationRecordCardProps {
  record: ConsultationRecord;
  onClick?: () => void;
  ellipsis?: boolean;
}

const ConsultationRecordCard: React.FC<ConsultationRecordCardProps> = ({
  record,
  onClick,
  ellipsis,
}) => {
  const navigate = useNavigate();

  const getCardStyles = () => {
    switch (record.status) {
      case "COMPLETED":
        return {
          backgroundColor: "white",
          border: `1px solid #f0f0f0`, // gray-4
        };
      default:
        return {
          backgroundColor: green[0],
          border: `1px solid ${green[3]}`,
        };
    }
  };

  const getIconClasses = () => {
    const baseClasses = "text-xl mr-4 flex-shrink-0";
    return baseClasses;
  };

  const getIconStyles = () => {
    switch (record.status) {
      case "COMPLETED":
        return { color: gray[4] };
      default:
        return { color: green[4] };
    }
  };

  const getIcon = () => {
    switch (record.status) {
      case "COMPLETED":
        return (
          <CheckOutlined className={getIconClasses()} style={getIconStyles()} />
        );
      default:
        return (
          <CalendarOutlined
            className={getIconClasses()}
            style={getIconStyles()}
          />
        );
    }
  };

  const handleClickEnter = () => {
    navigate(`/video-call/${record.id}`);
  };

  return (
    <Card
      className={`${onClick ? "cursor-pointer" : ""}`}
      style={getCardStyles()}
      bodyStyle={{
        padding: "16px",
        display: "flex",
        alignItems: "flex-start",
      }}
      onClick={onClick}
    >
      <div className="flex items-center w-full">
        {getIcon()}
        <div className="flex flex-1 flex-col min-w-0 items-start">
          {record.status === "COMPLETED" ? (
            <>
              <Text strong>{record.classification}</Text>
              <Text>{record.title}</Text>
              <Text ellipsis={ellipsis}>{record.content}</Text>
            </>
          ) : (
            <Text strong>진료가 예정되어 있습니다.</Text>
          )}
          <Text type="secondary">{record.createdAt.toLocaleDateString()}</Text>
          <Button className="mt-2" size="small" onClick={handleClickEnter}>
            통화방 입장하기
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ConsultationRecordCard;
