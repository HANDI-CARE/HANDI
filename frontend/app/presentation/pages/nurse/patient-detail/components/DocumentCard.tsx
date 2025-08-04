import {
  CalendarOutlined,
  CheckOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { Card, Typography } from "antd";
import React from "react";

import { gray, green } from "@ant-design/colors";
import type { ConsultationRecord } from "~/features/patient/domain/ConsultationRecord";
import type { DocumentItem } from "~/features/patient/domain/DocumentItem";

const { Text } = Typography;

interface DocumentItemCardProps {
  document: DocumentItem;
  onClick?: () => void;
}

const DocumentItemCard: React.FC<DocumentItemCardProps> = ({
  document,
  onClick,
}) => {
  const getCardStyles = () => {
    return {
      backgroundColor: "white",
      border: `1px solid #f0f0f0`, // gray-4
    };
  };

  const getIconClasses = () => {
    const baseClasses = "text-xl mr-4 flex-shrink-0";
    return baseClasses;
  };

  const getIconStyles = () => {
    return { color: gray[4] };
  };

  const getIcon = () => {
    return (
      <FileTextOutlined className={getIconClasses()} style={getIconStyles()} />
    );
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
        <div className="flex flex-1 flex-col min-w-0">
              <Text strong>{document.name}</Text>
          <Text type="secondary">{document.uploadedAt.toLocaleDateString()}</Text>
        </div>
      </div>
    </Card>
  );
};

export default DocumentItemCard;
