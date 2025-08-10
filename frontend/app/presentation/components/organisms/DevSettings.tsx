import {
  DeleteOutlined,
  SaveOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import {
  Button,
  Divider,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Switch,
  Typography,
  message,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import type { User } from "../../../features/user/domain/User";
import { UserRole } from "../../../features/user/domain/User";
import { useUserStore } from "../../stores/userStore";

export default function DevSettings() {
  const { user, setUser, removeUser } = useUserStore();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm<User>();

  const roleOptions = useMemo(
    () => [
      { label: "nurse", value: UserRole.NURSE },
      { label: "guardian", value: UserRole.GUARDIAN },
      { label: "admin", value: UserRole.ADMIN },
    ],
    []
  );

  useEffect(() => {
    if (open) {
      form.setFieldsValue(user ?? ({} as User));
    }
  }, [open, user, form]);

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const updatedUser: User = {
        id: values.id ?? 0,
        oauthUserId: values.oauthUserId ?? 0,
        organizationId: values.organizationId ?? 0,
        isApproved: Boolean(values.isApproved),
        role: values.role ?? UserRole.GUARDIAN,
        name: values.name ?? "",
        email: values.email ?? "",
        phoneNumber: values.phoneNumber ?? "",
        profileImageUrl: values.profileImageUrl ?? "",
        address: values.address ?? "",
        fcmToken: values.fcmToken ?? "",
        needsAdditionalInfo: Boolean(values.needsAdditionalInfo),
      };
      setUser(updatedUser);
      message.success("유저 정보가 저장되었습니다.");
      setOpen(false);
    } catch (err) {
      // validation error is handled by antd form
    }
  };

  const handleRemove = async () => {
    await removeUser();
    message.success("유저 정보가 삭제되었습니다.");
    setOpen(false);
  };

  return (
    <>
      <div className="fixed left-6 bottom-6 z-9999">
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<SettingOutlined />}
          onClick={() => setOpen(true)}
          aria-label="개발자 설정"
        />
      </div>

      <Modal
        title="개발자 설정"
        open={open}
        onCancel={() => setOpen(false)}
        footer={[
          <Button
            key="delete"
            danger
            icon={<DeleteOutlined />}
            onClick={handleRemove}
          >
            유저 삭제
          </Button>,
          <Button
            key="save"
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleSave}
          >
            저장
          </Button>,
        ]}
        width={720}
        destroyOnHidden
      >
        <Typography.Paragraph type="secondary" style={{ marginBottom: 12 }}>
          좌측 하단 버튼은 언제나 표시됩니다. 아래 폼에서 `user` 정보를 직접
          수정하거나 삭제할 수 있습니다.
        </Typography.Paragraph>
        <Divider style={{ margin: "8px 0 16px" }} />

        <Form<User> form={form} layout="vertical" initialValues={user ?? {}}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item<User> label="ID" name="id">
              <InputNumber style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item<User> label="OAuth User ID" name="oauthUserId">
              <InputNumber style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item<User> label="Organization ID" name="organizationId">
              <InputNumber style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item<User> label="Role" name="role">
              <Select options={roleOptions} allowClear />
            </Form.Item>

            <Form.Item<User> label="Name" name="name">
              <Input />
            </Form.Item>
            <Form.Item<User> label="Email" name="email">
              <Input />
            </Form.Item>
            <Form.Item<User> label="Phone Number" name="phoneNumber">
              <Input />
            </Form.Item>
            <Form.Item<User> label="Profile Image URL" name="profileImageUrl">
              <Input />
            </Form.Item>
            <Form.Item<User> label="Address" name="address">
              <Input />
            </Form.Item>
            <Form.Item<User> label="FCM Token" name="fcmToken">
              <Input />
            </Form.Item>

            <Form.Item<User>
              label="승인 여부 (isApproved)"
              name="isApproved"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
            <Form.Item<User>
              label="추가정보 필요 (needsAdditionalInfo)"
              name="needsAdditionalInfo"
              valuePropName="checked"
            >
              <Switch />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </>
  );
}
