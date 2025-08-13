import {
  CalendarOutlined,
  ClockCircleOutlined,
  DashboardOutlined,
  EditOutlined,
  FileTextOutlined,
  MedicineBoxOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  VideoCameraOutlined,
  AppstoreOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Layout, Menu } from "antd";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import { UserRole } from "../../../../features/user/domain/User";
import { useAuthStore } from "../../../stores/authStore";

const { Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  const nurseMenuItems: MenuItem[] = [
    {
      key: "dashboard",
      icon: <ClockCircleOutlined />,
      label: "대시보드",
      children: [
        {
          key: "overview",
          label: <Link to="/nurse/dashboard">모아보기</Link>,
        },
        {
          key: "today-tasks",
          label: <Link to="/nurse/today-tasks">오늘 할 일</Link>,
        },
        {
          key: "schedule",
          label: <Link to="/nurse/schedule">일정 보기</Link>,
        },
      ],
    },
    {
      key: "patients",
      icon: <EditOutlined />,
      label: "환자 정보",
      children: [
        {
          key: "patient-list",
          label: <Link to="/nurse/patients">환자 목록</Link>,
        },
        {
          key: "patient-detail",
          label: <Link to="/nurse/patients/detail">환자 상세</Link>,
        },
        {
          key: "medication-check",
          label: <Link to="/nurse/medication-check">복약 체크</Link>,
        },
        {
          key: "document-archive",
          label: <Link to="/nurse/document-archive">문서 보관함</Link>,
        },
      ],
    },
    {
      key: "consultation",
      icon: <AppstoreOutlined />,
      label: "원격 상담",
      children: [
        {
          key: "consultation-dashboard",
          label: <Link to="/nurse/consultation">상담 대시보드</Link>,
        },
        {
          key: "consultation-reservation",
          label: <Link to="/nurse/consultation-schedules">상담 예약</Link>,
        },
        {
          key: "consultation-schedule",
          label: (
            <Link to="/nurse/consultation-schedule-management">
              상담 일정관리
            </Link>
          ),
        },
        {
          key: "video-call",
          label: <Link to="/nurse/video-call">상담 입장하기</Link>,
        },
      ],
    },
    {
      key: "settings",
      icon: <UserOutlined />,
      label: "설정",
      children: [
        {
          key: "institution-settings",
          label: <Link to="/nurse/settings/institution">기관 설정</Link>,
        },
        {
          key: "environment-settings",
          label: <Link to="/nurse/settings/environment">환경 설정</Link>,
        },
      ],
    },
  ];

  const adminMenuItems: MenuItem[] = [
    {
      key: "dashboard",
      icon: <ClockCircleOutlined />,
      label: "대시보드",
      children: [
        {
          key: "overview",
          label: <Link to="/admin/dashboard">모아보기</Link>,
        },
        {
          key: "today-tasks",
          label: <Link to="/admin/dashboard/tasks">오늘 할 일</Link>,
        },
        {
          key: "schedule",
          label: <Link to="/admin/dashboard/schedule">일정 보기</Link>,
        },
      ],
    },
    {
      key: "management",
      icon: <TeamOutlined />,
      label: "관리",
      children: [
        {
          key: "hospital-management",
          label: <Link to="/admin/hospital">병원 관리</Link>,
        },
        {
          key: "user-management",
          label: <Link to="/admin/users">사용자 관리</Link>,
        },
      ],
    },
    {
      key: "settings",
      icon: <UserOutlined />,
      label: "설정",
      children: [
        {
          key: "institution-settings",
          label: <Link to="/admin/settings/institution">기관 설정</Link>,
        },
        {
          key: "environment-settings",
          label: <Link to="/admin/settings/environment">환경 설정</Link>,
        },
      ],
    },
  ];

  const guestMenuItems: MenuItem[] = [
    {
      key: "/",
      icon: <DashboardOutlined />,
      label: <Link to="/">홈</Link>,
    },
    {
      key: "/login",
      icon: <UserOutlined />,
      label: <Link to="/login">로그인</Link>,
    },
  ];

  const menuItems =
    !isAuthenticated || !user
      ? guestMenuItems
      : user.role === UserRole.NURSE
      ? nurseMenuItems
      : adminMenuItems;

  // 현재 경로에 따라 선택된 메뉴 키를 결정
  const getSelectedKeys = () => {
    const path = location.pathname;
    if (path.includes("/nurse/dashboard")) return ["overview"];
    if (path.includes("/nurse/today-tasks")) return ["today-tasks"];
    if (path.includes("/nurse/schedule")) return ["schedule"];
    if (
      path.includes("/nurse/patients") &&
      !path.includes("/medication-check") &&
      !path.includes("/document-archive") &&
      !path.includes("/patients/detail")
    )
      return ["patient-list"];
    if (path.includes("/nurse/patients/detail")) return ["patient-detail"];
    if (path.includes("/nurse/medication-check")) return ["medication-check"];
    if (path.includes("/nurse/document-archive")) return ["document-archive"];
    if (
      path.includes("/nurse/consultation") &&
      !path.includes("/consultation-schedules") &&
      !path.includes("/consultation-schedule-management")
    )
      return ["consultation-dashboard"];
    if (path.includes("/nurse/consultation-schedules"))
      return ["consultation-reservation"];
    if (path.includes("/nurse/consultation-schedule-management"))
      return ["consultation-schedule"];
    if (path.includes("/nurse/video-call")) return ["video-call"];
    if (path.includes("/nurse/settings/institution"))
      return ["institution-settings"];
    if (path.includes("/nurse/settings/environment"))
      return ["environment-settings"];
    if (path.includes("/admin/dashboard")) return ["overview"];
    if (path.includes("/admin/hospital")) return ["hospital-management"];
    return [path];
  };

  // 현재 경로에 따라 열린 서브메뉴를 결정
  const getOpenKeys = () => {
    const path = location.pathname;
    if (
      path.includes("/nurse/dashboard") ||
      path.includes("/nurse/today-tasks") ||
      path.includes("/nurse/schedule")
    )
      return ["dashboard"];
    if (
      path.includes("/nurse/patients") ||
      path.includes("/nurse/medication-check") ||
      path.includes("/nurse/document-archive")
    )
      return ["patients"];
    if (path.includes("/nurse/consultation")) return ["consultation"];
    if (path.includes("/nurse/video-call")) return ["consultation"];
    if (
      path.includes("/nurse/settings/institution") ||
      path.includes("/nurse/settings/environment")
    )
      return ["settings"];
    if (path.includes("/admin/dashboard")) return ["dashboard"];
    if (path.includes("/admin/hospital")) return ["management"];
    return [];
  };

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      theme="light"
      className="border-r border-gray-200"
      width={256}
    >
      <div className="p-4">
        <div className={`text-center ${collapsed ? "px-0" : "px-2"}`}>
          <div
            className={`font-semibold text-gray-800 ${
              collapsed ? "text-xs" : "text-sm"
            }`}
          >
            {!isAuthenticated || !user
              ? "게스트 모드"
              : user.role === UserRole.NURSE
              ? "간호사 모드"
              : "관리자 모드"}
          </div>
          {!collapsed && isAuthenticated && user && (
            <div className="text-xs text-gray-500 mt-1">{user.name}</div>
          )}
        </div>
      </div>

      <Menu
        mode="inline"
        selectedKeys={getSelectedKeys()}
        defaultOpenKeys={getOpenKeys()}
        items={menuItems}
        className="border-r-0 custom-sidebar-menu"
        style={
          {
            "--ant-primary-color": "#08979c",
            "--ant-primary-color-hover": "#08979c",
            "--ant-primary-color-active": "#08979c",
            "--ant-menu-item-selected-bg": "#08979c",
            "--ant-menu-item-selected-color": "#ffffff",
            "--ant-menu-submenu-title-color": "#000000",
            "--ant-menu-submenu-title-hover-color": "#000000",
            "--ant-menu-submenu-title-selected-color": "#ffffff",
            "--ant-menu-submenu-title-selected-bg": "#08979c",
            "--ant-menu-item-active-bg": "#08979c",
            "--ant-menu-item-hover-bg": "#e6fffb",
          } as React.CSSProperties
        }
      />

      {/* 하단 메뉴 토글 아이콘 */}
      <div className="absolute bottom-4 left-4">
        <MenuOutlined className="text-gray-500 cursor-pointer" />
      </div>
    </Sider>
  );
};

export default Sidebar;
