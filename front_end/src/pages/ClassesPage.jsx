import { Typography, Card, Empty } from "antd";

export function ClassesPage() {
  return (
    <Card bordered={false} style={{ borderRadius: 12, minHeight: 400 }}>
      <Typography.Title level={4} style={{ marginTop: 0, marginBottom: 24 }}>
        Danh sách lớp học
      </Typography.Title>
      <Empty description="Tính năng quản lý lớp học đang được phát triển" />
    </Card>
  );
}