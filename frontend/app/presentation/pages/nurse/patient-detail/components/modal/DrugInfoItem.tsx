import { CloseOutlined } from "@ant-design/icons";
import { Alert, Button, Typography } from "antd";
import { useState } from "react";
import type { DrugInfo } from "~/features/drug/application/domain/DrugInfo";

const { Text, Title } = Typography;

interface DrugInfoItemProps {
  drugInfo: DrugInfo;
  onRemove?: () => void;
  showImportantInfoOnly?: boolean;
}

export default function DrugInfoItem({
  drugInfo,
  onRemove,
  showImportantInfoOnly,
}: DrugInfoItemProps) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <div className="flex flex-row gap-4 items-start">
      <img
        src={drugInfo.image}
        alt={drugInfo.productName}
        className="w-36 md:w-42 lg:w-48 rounded-lg"
      />
      <div className="flex flex-col flex-shrink-0">
        <Title level={5}>{drugInfo.productName}</Title>
        {drugInfo.dosage ? (
          <Text>{drugInfo.dosage}</Text>
        ) : (
          <Text type="secondary">용량 미상</Text>
        )}
        {drugInfo.manufacturer ? (
          <Text>{drugInfo.manufacturer}</Text>
        ) : (
          <Text type="secondary">제조사 미상</Text>
        )}
      </div>
      {/* 기본값: col. 넓을때: row. showDetail: 무조건 row */}
      <div className="flex flex-row ml-8 flex-1 gap-2 w-108 md:w-120 lg:w-144">
        {drugInfo.description ? (
          <div className="flex flex-col flex-1 gap-2 items-end">
            <div
              className={`max-w-180 flex ${
                showDetail ? "flex-col" : "flex-col xl:flex-row"
              } gap-2`}
            >
              {!showImportantInfoOnly && (
                <>
                  <Alert
                    type="success"
                    className="flex flex-col flex-1 flex-shrink-0 gap-2 !items-start"
                    message={
                      <div className="flex flex-col gap-2">
                        <Text strong>용법 및 용량</Text>
                        <Text>
                          {
                            drugInfo.description?.[
                              showDetail ? "상세" : "키워드"
                            ]["용법 및 용량"]
                          }
                        </Text>
                      </div>
                    }
                  />
                  <Alert
                    type="warning"
                    className="flex flex-col flex-1 flex-shrink-0 gap-2 !items-start"
                    message={
                      <div className="flex flex-col gap-2">
                        <Text strong>효능 및 효과</Text>
                        <Text>
                          {
                            drugInfo.description?.[
                              showDetail ? "상세" : "키워드"
                            ]["효능 및 효과"]
                          }
                        </Text>
                      </div>
                    }
                  />
                </>
              )}

              <Alert
                type="error"
                className="flex flex-col flex-1 flex-shrink-0 gap-2 !items-start"
                message={
                  <div className="flex flex-col gap-2">
                    <Text strong>복약 시 주의 사항</Text>
                    <Text>
                      {
                        drugInfo.description?.[showDetail ? "상세" : "키워드"][
                          "복약 시 주의 사항"
                        ]
                      }
                    </Text>
                  </div>
                }
              />
            </div>
            <Button type="link" onClick={() => setShowDetail(!showDetail)}>
              {showDetail ? "간략히" : "자세히"}
            </Button>
          </div>
        ) : (
          <></>
        )}
      </div>
      {onRemove && <CloseOutlined onClick={onRemove} />}
    </div>
  );
}
