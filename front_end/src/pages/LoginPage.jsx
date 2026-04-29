import { Card, Form, Input, Button, Typography, message } from "antd";
import { api } from "../lib/api.js";
import { useNavigate } from "react-router-dom";

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <div style={{ 
      minHeight: "100vh", 
      display: "flex", 
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      padding: 16 
    }}>
      <div style={{ marginBottom: 32, textAlign: "center" }}>
        <img src="/favicon.svg" alt="logo" style={{ width: 64, marginBottom: 16 }} />
        <Typography.Title level={2} style={{ margin: 0, color: "#1d4ed8" }}>
          School System
        </Typography.Title>
        <Typography.Text type="secondary">Hệ thống quản lý thông tin giáo viên</Typography.Text>
      </div>

      <Card bordered={false} style={{ width: 400, borderRadius: 12, boxShadow: "0 10px 25px rgba(0,0,0,0.05)" }}>
        <Typography.Title level={4} style={{ marginTop: 0, marginBottom: 24, textAlign: "center" }}>
          Đăng nhập
        </Typography.Title>
        <Form
          layout="vertical"
          onFinish={async (values) => {
            try {
              const res = await api.post("/auth/login", values);
              localStorage.setItem("accessToken", res.data.data.accessToken);
              message.success("Đăng nhập thành công");
              navigate("/dashboard");
            } catch (e) {
              message.error(e?.response?.data?.error?.message || "Đăng nhập thất bại");
            }
          }}
          initialValues={{ email: "admin@school.edu.vn", password: "123456" }}
        >
          <Form.Item 
            name="email" 
            label="Email" 
            rules={[{ required: true, message: "Vui lòng nhập email" }, { type: "email", message: "Email không hợp lệ" }]}
          >
            <Input size="large" placeholder="admin@school.edu.vn" />
          </Form.Item>
          <Form.Item 
            name="password" 
            label="Mật khẩu" 
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password size="large" placeholder="••••••••" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block size="large" style={{ height: 48, borderRadius: 8, marginTop: 12 }}>
            Đăng nhập
          </Button>
        </Form>
      </Card>
      
      <Typography.Text type="secondary" style={{ marginTop: 24, fontSize: 12 }}>
        © 2026 School System. All rights reserved.
      </Typography.Text>
    </div>
  );
}

