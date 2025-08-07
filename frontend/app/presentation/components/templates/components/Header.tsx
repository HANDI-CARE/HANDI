import { Layout, Dropdown, Avatar, Badge, List, Segmented } from "antd";
import {
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  BellOutlined,
  VideoCameraOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Button } from "../../atoms";
import { useAuthStore } from "../../../stores/authStore";
import { useNavigate } from "react-router";

const { Header: AntHeader } = Layout;

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  // 알림 데이터
  const notifications = [
    {
      id: 1,
      type: "warning",
      icon: <ClockCircleOutlined style={{ color: "#faad14" }} />,
      title: "화상 상담 알림",
      content: "10분 뒤 화상 상담이 시작됩니다. 준비를 마쳐주세요.",
      time: "방금 전",
    },
    {
      id: 2,
      type: "success",
      icon: <CheckCircleOutlined style={{ color: "#52c41a" }} />,
      title: "복약 완료",
      content: "오늘의 복약을 완료하였습니다.",
      time: "5분 전",
    },
    {
      id: 3,
      type: "info",
      icon: <VideoCameraOutlined style={{ color: "#1890ff" }} />,
      title: "화상 상담 종료",
      content: "화상 상담이 종료되었습니다. 몇 분 뒤 요약 문서가 생성됩니다.",
      time: "15분 전",
    },
    {
      id: 4,
      type: "success",
      icon: <FileTextOutlined style={{ color: "#52c41a" }} />,
      title: "문서 요약 완료",
      content: "화상 상담 문서 요약이 완료되었습니다.",
      time: "30분 전",
    },
  ];

  const handleLogout = () => {
    logout();
  };

  const handleSettings = () => {
    navigate("/admin/settings");
  };

  const handleLogoClick = () => {
    if (isAuthenticated && user) {
      // 로그인된 사용자는 각자의 대시보드로 이동
      if (user.role === "nurse") {
        navigate("/nurse/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/hospital");
      }
    } else {
      // 로그인되지 않은 사용자는 Home으로 이동
      navigate("/");
    }
  };

  const userMenuItems: MenuProps["items"] = [
    {
      key: "fontSize",
      label: (
        <div className="px-2 py-1">
          <div className="text-xs text-gray-500 mb-2">글씨 크기 조정</div>
          <Segmented
            options={[
              { label: "작게", value: "small" },
              { label: "보통", value: "medium" },
              { label: "크게", value: "large" },
            ]}
            defaultValue="medium"
            size="small"
            style={{ fontSize: "12px" }}
          />
        </div>
      ),
    },
    {
      type: "divider",
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "설정",
      onClick: handleSettings,
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "로그아웃",
      onClick: handleLogout,
    },
  ];

  const notificationMenuItems: MenuProps["items"] = [
    {
      key: "notifications",
      label: (
        <div className="w-80 max-h-96 overflow-y-auto">
          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
              알림
            </h3>
          </div>
          <List
            dataSource={notifications}
            renderItem={(notification) => (
              <List.Item className="px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                <List.Item.Meta
                  avatar={notification.icon}
                  title={
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {notification.title}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {notification.time}
                      </span>
                    </div>
                  }
                  description={
                    <span className="text-sm text-gray-600 dark:text-gray-300">
                      {notification.content}
                    </span>
                  }
                />
              </List.Item>
            )}
          />
          <div className="p-3 border-t border-gray-200 dark:border-gray-700">
            <button className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 w-full text-center">
              모든 알림 보기
            </button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <AntHeader
      className="bg-white shadow-sm border-b border-gray-200 px-6 flex items-center justify-between"
      style={{ backgroundColor: "white", color: "black" }}
    >
      <div className="flex items-center">
        <div
          className="flex items-center cursor-pointer hover:opacity-80 transition-opacity"
          onClick={handleLogoClick}
        >
          <img
            src="/images/handi-logo.png"
            alt="Handi Logo"
            className="h-8 w-auto mr-2"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {isAuthenticated && user ? (
          <>
            {/* 알림 벨 */}
            <Dropdown
              menu={{ items: notificationMenuItems }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <div className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-lg">
                <Badge count={notifications.length} size="small">
                  <BellOutlined className="text-xl text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100" />
                </Badge>
              </div>
            </Dropdown>

            {/* 사용자 프로필 */}
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={["click"]}
            >
              <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 px-3 py-2 rounded-lg">
                <Avatar icon={<UserOutlined />} size="small" />
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-200">
                    {user.name ||
                      (user.role === "nurse" ? "김간호사" : "김관리자")}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {user.role === "nurse" ? "간호사" : "관리자"}
                  </span>
                </div>
              </div>
            </Dropdown>
          </>
        ) : (
          <Button
            type="link"
            onClick={() => navigate("/login")}
            className="font-bold text-[#006d75] hover:text-[#00838f]"
            style={{
              fontFamily: "Pretendard",
              color: "#006d75 !important",
              fontWeight: "bold",
            }}
          >
            로그인
          </Button>
        )}
      </div>
    </AntHeader>
  );
};

export default Header;
