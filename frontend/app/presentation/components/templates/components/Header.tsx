import {
  LogoutOutlined,
  SettingOutlined,
  UserOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Avatar, Dropdown, Layout, Segmented } from "antd";
import { useNavigate } from "react-router";
import type { User } from "~/features/user/domain/User";
import { useUserStore } from "../../../stores/userStore";
import { Button } from "../../atoms";

const { Header: AntHeader } = Layout;

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useUserStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  const handleSettings = () => {
    navigate("/admin/users");
  };

  const handleLogoClick = () => {
    // 모든 사용자가 Home으로 이동
    navigate("/");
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

  const getUserDisplayName = (user: User) => {
    if (user.role === "nurse") {
      return "간호사";
    } else if (user.role === "guardian") {
      return "보호자";
    } else if (user.role === "admin") {
      return "관리자";
    }
    return "게스트";
  };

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
                    {user.name}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {getUserDisplayName(user)}
                  </span>
                </div>
              </div>
            </Dropdown>
          </>
        ) : (
          <Button
            type="link"
            onClick={() =>
              navigate("/login", {
                state: { previousLocation: location.pathname },
              })
            }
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
