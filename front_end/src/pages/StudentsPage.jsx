import { Typography, Card, Empty } from "antd";

export function StudentsPage() {
  return (
    <Card bordered={false} style={{ borderRadius: 12, minHeight: 400 }}>
      <Typography.Title level={4} style={{ marginTop: 0, marginBottom: 24 }}>
        Danh sách học sinh
      </Typography.Title>
      <Empty description="Tính năng quản lý học sinh đang được phát triển" />
    </Card>
  );
}