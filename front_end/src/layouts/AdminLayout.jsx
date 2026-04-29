import { useState, useEffect } from "react";
import { Layout, Menu, Typography, Button, Space, Avatar } from "antd";
import {
  BarChartOutlined,
  TeamOutlined,
  UserOutlined,
  IdcardOutlined,
  LogoutOutlined,
  DatabaseOutlined,
  DownOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import dayjs from "dayjs";

const { Header, Sider, Content } = Layout;

export function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(dayjs());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(dayjs());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedKey =
    location.pathname.startsWith("/dashboard")
      ? "dashboard"
      : location.pathname.startsWith("/teacher-positions")
      ? "teacher-positions"
      : location.pathname.startsWith("/teachers")
      ? "teachers"
      : "dashboard";

  const menuItems = [
    { key: "dashboard", icon: <BarChartOutlined />, label: <Link to="/dashboard">Thống kê</Link> },
    {
      key: "class",
      icon: <TeamOutlined />,
      label: "Lớp học",
      children: [{ key: "class-list", label: <Link to="/classes">Danh sách lớp</Link> }],
    },
    {
      key: "student",
      icon: <UserOutlined />,
      label: "Học sinh",
      children: [{ key: "student-list", label: <Link to="/students">Danh sách học sinh</Link> }],
    },
    {
      key: "teachers",
      icon: <IdcardOutlined />,
      label: <Link to="/teachers">Giáo viên</Link>,
    },
    {
      key: "data",
      icon: <DatabaseOutlined />,
      label: "Dữ liệu",
      children: [
        {
          key: "teacher-positions",
          label: <Link to="/teacher-positions">Vị trí công tác</Link>,
        },
      ],
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider width={240} theme="light" style={{ borderRight: "1px solid #f0f0f0" }}>
        <div style={{ padding: "16px 24px", display: "flex", alignItems: "center", gap: 8 }}>
          <img src="/favicon.svg" alt="logo" style={{ width: 32 }} />
          <Typography.Title level={4} style={{ margin: 0, color: "#1d4ed8", fontSize: 18 }}>
            School System
          </Typography.Title>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={["data"]}
          items={menuItems}
          style={{ borderRight: 0 }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            borderBottom: "1px solid #f0f0f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 24px",
            height: 64,
          }}
        >
          <Space size="large">
            <Typography.Text style={{ color: "#1d4ed8", fontWeight: 600 }}>
              School System
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {currentTime.format("DD/MM/YYYY HH:mm:ss")}
            </Typography.Text>
          </Space>

          <Space size="middle">
            <div style={{ textAlign: "right", lineHeight: "1.2" }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Admin</div>
              <div style={{ fontSize: 10, color: "#f97316", fontWeight: "bold" }}>ADMIN</div>
            </div>
            <Avatar icon={<UserOutlined />} style={{ backgroundColor: "#d1d5db" }} />
            <Button
              type="text"
              icon={<LogoutOutlined />}
              onClick={() => {
                localStorage.removeItem("accessToken");
                navigate("/login");
              }}
            >
              Đăng xuất
            </Button>
          </Space>
        </Header>

        <Content style={{ padding: "24px", background: "#f8fafc", overflow: "auto" }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

