import {
  CloseOutlined,
  PictureOutlined,
  SearchOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import {
  Button,
  Card,
  ConfigProvider,
  DatePicker,
  Divider,
  Empty,
  Form,
  Input,
  List,
  Modal,
  Spin,
  Typography,
  Upload,
  type UploadFile,
  type UploadProps,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useEffect, useMemo, useState } from "react";
import type { DrugInfo } from "~/features/drug/application/domain/DrugInfo";
import type { MedicationScheduleTime } from "~/features/patient/domain/MedicationItem";
import { DRUG_AI_URL } from "~/shared/constants/url";
import { httpClient } from "~/shared/infrastructure/api/httpClient";
import MedicationTimingTag from "../MedicationTimingTag";
import DetectPrescriptionModal from "./DetectPrescriptionModal";
import type { DrugSearchResult } from "./AddPrescriptionModal";

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Text, Title } = Typography;

interface AddMedicationPhotoModalProps {
  open: boolean;
  onClose: () => void;
  /**
   * 이미지 추가 완료 후 기존 페이지에서 데이터 재로딩 등을 하기 위해 사용하는 콜백
   */
  onSaved: () => void;
}

export default function AddMedicationPhotoModal({
  open,
  onClose,
  onSaved,
}: AddMedicationPhotoModalProps) {
  const handleCancel = () => {
    onClose();
  };

  return (
    <ConfigProvider theme={{ token: { motion: false } }}>
      <Modal
        open={open}
        onCancel={handleCancel}
        title="복용 사진 등록"
        destroyOnHidden
        footer={null}
        width={800}
        className="max-h-[90vh] overflow-auto"
      >
        <AddMedicationPhotoModalContent
          onClose={onClose}
          onSaved={onSaved}
        />
      </Modal>
    </ConfigProvider>
  );
}

function AddMedicationPhotoModalContent({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form] = Form.useForm();

  // 약물 정보를 모두 추가한 후 저장 중 상태
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // TODO: 저장 구현
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
    onSaved();
    onClose();
  };

  // 파일 형식 검증 함수
  const validateFileType = (file: File): boolean => {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    return allowedTypes.includes(file.type);
  };

  // 파일 선택 영역 관련
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const uploadProps: UploadProps = {
    name: "file",
    multiple: false,
    fileList,
    accept: ".png,.jpg,.jpeg,.webp",
    showUploadList: false,
    beforeUpload: async (file) => {
      if (!validateFileType(file)) {
        console.error("지원되지 않는 파일 형식입니다");
        return false;
      }
      setFileList([file]);
    },
    onRemove: () => {
      setFileList([]);
    },
    onChange: (info) => {
      setFileList(info.fileList);
    },
  };

  const fileUrl = useMemo(() => {
    if (!fileList?.length || !fileList[0]?.originFileObj) {
      return null;
    }
    return URL.createObjectURL(fileList[0]?.originFileObj);
  }, [fileList]);

  console.log("file", fileList[0]?.originFileObj);

  return (
    <Spin size="large" spinning={isSaving} tip="복용 사진을 저장 중이에요.">
      <div className="px-2">
        <Form
          form={form}
          layout="vertical"
          className="space-y-4 flex flex-col gap-4"
        >
          {fileList.length === 0 ? (
            <Upload.Dragger {...uploadProps} className="w-full">
              <div className="flex flex-col items-center justify-center py-8">
                <PictureOutlined className="text-4xl text-blue-500 mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  사진 파일을 선택하거나 여기에 끌어다 놓으세요.
                </p>
                <p className="text-sm text-gray-500">
                  PNG, JPG, WebP 형식의 파일만 지원됩니다.
                </p>
              </div>
            </Upload.Dragger>
          ) : (
            <img src={fileUrl!} alt="uploaded" />
          )}

          {/* 하단 버튼 */}
          <div className="flex justify-end gap-3 pt-4">
            <Button onClick={onClose} className="px-8">
              취소
            </Button>
            <Button type="primary" onClick={handleSave} className="px-8">
              저장
            </Button>
          </div>
        </Form>
      </div>
    </Spin>
  );
}
