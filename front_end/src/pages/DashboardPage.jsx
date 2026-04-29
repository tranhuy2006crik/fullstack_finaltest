import { Card, Col, Row, Statistic, Typography, Spin } from "antd";
import { IdcardOutlined, DatabaseOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => {
        setStats(res.data.data);
      })
      .catch((err) => {
        console.error("Failed to fetch dashboard stats:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const chartData = [
    { name: "Giáo viên", count: stats?.teachers || 0 },
    { name: "Vị trí", count: stats?.positions || 0 },
    { name: "Lớp học", count: stats?.classes || 0 },
    { name: "Học sinh", count: stats?.students || 0 },
  ];

  if (loading) {
    return (
      <div style={{ padding: 48, textAlign: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <Typography.Title level={2} style={{ marginBottom: 32 }}>
        Thống kê hệ thống
      </Typography.Title>

      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card bordered={false} style={{ borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
            <Statistic
              title="Tổng số giáo viên"
              value={stats?.teachers ?? 0}
              prefix={<IdcardOutlined style={{ color: "#3b82f6" }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
            <Statistic
              title="Vị trí công tác"
              value={stats?.positions ?? 0}
              prefix={<DatabaseOutlined style={{ color: "#10b981" }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
            <Statistic
              title="Lớp học"
              value={stats?.classes ?? 0}
              prefix={<TeamOutlined style={{ color: "#f59e0b" }} />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}>
            <Statistic
              title="Học sinh"
              value={stats?.students ?? 0}
              prefix={<UserOutlined style={{ color: "#ef4444" }} />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={16}>
          <Card
            title="Biểu đồ cột"
            bordered={false}
            style={{ borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
          >
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" name="Số lượng" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
        <Col span={8}>
          <Card
            title="Phân bổ"
            bordered={false}
            style={{ borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
          >
            <div style={{ width: "100%", height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={chartData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
