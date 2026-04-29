import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Drawer,
  Form,
  Input,
  Space,
  Table,
  Tag,
  message,
  Row,
  Col,
  Segmented,
  Typography,
  Popconfirm,
} from "antd";
import { PlusOutlined, ReloadOutlined, EyeOutlined, SaveOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { api } from "../lib/api.js";

export function TeacherPositionsPage() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/teacher-positions");
      setData(res.data.data || []);
    } catch (e) {
      // message.error(e?.response?.data?.error?.message || "Không tải được dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = useMemo(
    () => [
      {
        title: "STT",
        dataIndex: "stt",
        width: 70,
        render: (_v, _r, idx) => idx + 1,
      },
      {
        title: "MÃ",
        dataIndex: "code",
        width: 120,
        render: (v) => <Typography.Text type="secondary">{v}</Typography.Text>,
      },
      { title: "TÊN", dataIndex: "name" },
      {
        title: "Trạng thái",
        dataIndex: "isActive",
        width: 140,
        render: (v) => (
          <Tag color={v ? "green" : "default"} style={{ borderRadius: 4 }}>
            {v ? "Hoạt động" : "Ngừng"}
          </Tag>
        ),
      },
      {
        title: "MÔ TẢ",
        dataIndex: "des",
        render: (v) => <Typography.Text type="secondary">{v || "N/A"}</Typography.Text>,
      },
      {
        title: "Hành động",
        key: "actions",
        width: 150,
        render: (_, record) => (
          <Space>
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => {
                setEditingId(record.id);
                form.setFieldsValue(record);
                setOpen(true);
              }}
            />
            <Popconfirm
              title="Xóa vị trí"
              description="Bạn có chắc chắn muốn xóa vị trí này?"
              onConfirm={async () => {
                try {
                  await api.delete(`/teacher-positions/${record.id}`);
                  message.success("Xóa vị trí thành công");
                  fetchData();
                } catch (e) {
                  message.error(e?.response?.data?.error?.message || "Xóa thất bại");
                }
              }}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [fetchData, form]
  );

  return (
    <div style={{ background: "#fff", padding: "24px", minHeight: "calc(100vh - 64px)", margin: "-24px" }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
        <Col>
          <Typography.Title level={4} style={{ margin: 0 }}>Vị trí công tác</Typography.Title>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData}>
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setOpen(true)}
              style={{ borderRadius: 6 }}
            >
              Tạo
            </Button>
          </Space>
        </Col>
      </Row>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data}
        pagination={false}
      />

      <Drawer
        title={editingId ? "Sửa vị trí công tác" : "Tạo vị trí công tác"}
        width={420}
        open={open}
        onClose={() => {
          setOpen(false);
          setEditingId(null);
          form.resetFields();
        }}
        destroyOnClose
        footer={
          <div style={{ textAlign: "right", padding: "10px 16px" }}>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              onClick={() => form.submit()}
              style={{ borderRadius: 6, height: 40, padding: "0 24px" }}
            >
              Lưu
            </Button>
          </div>
        }
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={async (values) => {
            try {
              if (editingId) {
                await api.patch(`/teacher-positions/${editingId}`, values);
                message.success("Cập nhật vị trí công tác thành công");
              } else {
                await api.post("/teacher-positions", values);
                message.success("Tạo vị trí công tác thành công");
              }
              setOpen(false);
              setEditingId(null);
              form.resetFields();
              fetchData();
            } catch (e) {
              message.error(e?.response?.data?.error?.message || "Thao tác thất bại");
            }
          }}
          initialValues={{ isActive: true }}
        >
          <Form.Item name="code" label="Mã" rules={[{ required: true }]}>
            <Input placeholder="Nhập mã vị trí" />
          </Form.Item>
          <Form.Item name="name" label="Tên" rules={[{ required: true }]}>
            <Input placeholder="Nhập tên vị trí" />
          </Form.Item>
          <Form.Item name="des" label="Mô tả">
            <Input.TextArea rows={4} placeholder="Nhập mô tả chi tiết" />
          </Form.Item>
          <Form.Item name="isActive" label="Trạng thái">
            <Segmented
              options={[
                { label: "Hoạt động", value: true },
                { label: "Ngừng", value: false },
              ]}
              block
            />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
}

