import { useEffect, useMemo, useState } from "react";
import {
  Avatar,
  Button,
  DatePicker,
  Drawer,
  Form,
  Input,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  Upload,
  message,
  Divider,
  Row,
  Col,
  Popconfirm,
} from "antd";
import { PlusOutlined, ReloadOutlined, UploadOutlined, EyeOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { api } from "../lib/api.js";

function formatHighestDegree(degrees = []) {
  if (!degrees || !degrees.length) return "N/A";
  const sorted = [...degrees].sort((a, b) => {
    const ga = a.isGraduated ? 1 : 0;
    const gb = b.isGraduated ? 1 : 0;
    if (ga !== gb) return gb - ga;
    return (b.year || 0) - (a.year || 0);
  });
  const d = sorted[0];
  return (
    <div>
      <div style={{ fontSize: 13, color: "#4f46e5", fontWeight: 500 }}>
        <span style={{ color: "#475569", fontWeight: "normal" }}>Bậc:</span> {d.type}
      </div>
      <div style={{ fontSize: 13, color: "#4f46e5", fontWeight: 500 }}>
        <span style={{ color: "#475569", fontWeight: "normal" }}>Chuyên ngành:</span> {d.major}
      </div>
    </div>
  );
}

export function TeachersPage() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [q, setQ] = useState("");

  const [positions, setPositions] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();

  const fetchPositions = async () => {
    try {
      const res = await api.get("/teacher-positions");
      setPositions(res.data.data || []);
    } catch {
      // ignore
    }
  };

  const fetchTeachers = async (next = {}) => {
    const page = next.page ?? meta.page;
    const limit = next.limit ?? meta.limit;
    setLoading(true);
    try {
      const res = await api.get("/teachers", { params: { page, limit, q } });
      setRows(res.data.data || []);
      setMeta(res.data.meta || { page, limit, total: 0, totalPages: 1 });
    } catch (e) {
      // message.error(e?.response?.data?.error?.message || "Không tải được dữ liệu");
      // For UI demo, if API fails, we could use mock data but let's stick to real API for now
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPositions();
    fetchTeachers({ page: 1 });
  }, []);

  const columns = useMemo(
    () => [
      {
        title: "Mã",
        dataIndex: "code",
        width: 100,
        render: (v) => <Typography.Text style={{ color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{v}</Typography.Text>,
      },
      {
        title: "Giáo viên",
        dataIndex: "user",
        render: (u) => (
          <Space align="start" size={12}>
            <Avatar
              size={40}
              src={u?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
              style={{ border: "1px solid #f0f0f0" }}
            />
            <div style={{ lineHeight: 1.4 }}>
              <Typography.Text strong style={{ fontSize: 14, color: "#4f46e5" }}>
                {u?.name}
              </Typography.Text>
              <div style={{ color: "#64748b", fontSize: 12 }}>{u?.email}</div>
              <div style={{ color: "#64748b", fontSize: 12 }}>{u?.phoneNumber}</div>
            </div>
          </Space>
        ),
      },
      {
        title: "Trình độ (cao nhất)",
        dataIndex: "degrees",
        width: 220,
        render: (degrees) => formatHighestDegree(degrees),
      },
      {
        title: "Bộ môn",
        dataIndex: "department",
        width: 90,
        render: () => <Typography.Text type="secondary">N/A</Typography.Text>,
      },
      {
        title: "TT Công tác",
        dataIndex: "teacherPositions",
        width: 150,
        render: (ps) => (
          <Typography.Text style={{ fontSize: 13, color: "#4f46e5", fontWeight: 500 }}>{ps?.[0]?.name || "N/A"}</Typography.Text>
        ),
      },
      {
        title: "Địa chỉ",
        dataIndex: ["user", "address"],
        width: 120,
        render: (v) => <Typography.Text style={{ fontSize: 13, color: "#4f46e5", fontWeight: 500, whiteSpace: "nowrap" }}>{v || "N/A"}</Typography.Text>,
      },
      {
        title: "Trạng thái",
        dataIndex: "isActive",
        width: 130,
        render: (v) => (
          <Tag color={v ? "success" : "default"} style={{ borderRadius: 4, padding: "2px 8px", border: "none", background: v ? "#22c55e" : "#f1f5f9", color: v ? "#fff" : "#475569", fontWeight: 500, whiteSpace: "nowrap" }}>
            {v ? "Đang công tác" : "Ngừng"}
          </Tag>
        ),
      },
      {
        title: "Hành động",
        key: "actions",
        width: 140,
        render: (_, record) => (
          <Space wrap={false} size={4}>
            <Button
              type="text"
              icon={<EyeOutlined />}
              style={{ color: "#475569", fontWeight: 500 }}
              onClick={() => {
                setEditingId(record.id);
                form.setFieldsValue({
                  ...record.user,
                  ...record,
                  dob: record.user?.dob ? dayjs(record.user.dob) : undefined,
                  startDate: record.startDate ? dayjs(record.startDate) : undefined,
                  endDate: record.endDate ? dayjs(record.endDate) : undefined,
                  teacherPositionsId: record.teacherPositions?.map((p) => p.id),
                });
                setOpen(true);
              }}
            >
              Chi tiết
            </Button>
            <Popconfirm
              title="Xóa giáo viên"
              description="Bạn có chắc chắn muốn xóa giáo viên này?"
              onConfirm={async () => {
                try {
                  await api.delete(`/teachers/${record.id}`);
                  message.success("Xóa giáo viên thành công");
                  fetchTeachers();
                } catch (e) {
                  message.error(e?.response?.data?.error?.message || "Xóa thất bại");
                }
              }}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button type="text" danger icon={<DeleteOutlined />} title="Xóa" />
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [fetchTeachers, form]
  );

  return (
    <div style={{ background: "#fff", padding: "24px", minHeight: "calc(100vh - 64px)", margin: "-24px" }}>
      <style>{`
        .ant-table-thead > tr > th {
          background-color: #f5f3ff !important;
          color: #1f2937 !important;
          font-weight: 600 !important;
          border-bottom: none !important;
        }
      `}</style>
      <Row justify="end" align="middle" style={{ marginBottom: 20 }}>
        <Col>
          <Space size="middle">
            <Input.Search
              placeholder="Tìm kiếm thông tin"
              allowClear
              onSearch={() => fetchTeachers({ page: 1 })}
              onChange={(e) => setQ(e.target.value)}
              style={{ width: 250 }}
            />
            <Button icon={<ReloadOutlined />} onClick={() => fetchTeachers({ page: 1 })}>
              Tải lại
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setOpen(true)}
              style={{ borderRadius: 6, fontWeight: 500 }}
            >
              Tạo mới
            </Button>
          </Space>
        </Col>
      </Row>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={{
          current: meta.page,
          pageSize: meta.limit,
          total: meta.total,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          onChange: (page, pageSize) => fetchTeachers({ page, limit: pageSize }),
          style: { marginTop: 20 },
        }}
      />

      <Drawer
        title={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{editingId ? "Sửa thông tin giáo viên" : "Tạo thông tin giáo viên"}</span>
          </div>
        }
        width={900}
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
              onClick={() => form.submit()}
              style={{ height: 40, padding: "0 32px", borderRadius: 6 }}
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
              const payload = {
                ...values,
                dob: values.dob ? values.dob.toDate() : undefined,
                startDate: values.startDate ? values.startDate.toDate() : undefined,
                endDate: values.endDate ? values.endDate.toDate() : undefined,
              };
              if (editingId) {
                await api.patch(`/teachers/${editingId}`, payload);
                message.success("Cập nhật giáo viên thành công");
              } else {
                await api.post("/teachers", payload);
                message.success("Tạo giáo viên thành công");
              }
              setOpen(false);
              setEditingId(null);
              form.resetFields();
              fetchTeachers({ page: 1 });
            } catch (e) {
              message.error(e?.response?.data?.error?.message || "Thao tác thất bại");
            }
          }}
          initialValues={{
            isActive: true,
            degrees: [],
          }}
        >
          <Row gutter={48}>
            <Col span={6} style={{ textAlign: "center" }}>
              <Avatar
                size={140}
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                style={{ border: "4px solid #f1f5f9", marginBottom: 16 }}
              />
              <Upload beforeUpload={() => false} maxCount={1} showUploadList={false}>
                <Button icon={<UploadOutlined />} style={{ borderRadius: 6 }}>
                  Chọn ảnh
                </Button>
              </Upload>
            </Col>

            <Col span={18}>
              <Divider orientation="left" style={{ margin: "0 0 16px 0", borderTopColor: "#e2e8f0" }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#475569" }}>Thông tin cá nhân</span>
              </Divider>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="name" label="Họ và tên" rules={[{ required: true }]}>
                    <Input placeholder="VD: Nguyễn Văn A" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="dob" label="Ngày sinh">
                    <DatePicker style={{ width: "100%" }} placeholder="Chọn ngày sinh" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="phoneNumber" label="Số điện thoại" rules={[{ required: true }]}>
                    <Input placeholder="Nhập số điện thoại" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="email" label="Email" rules={[{ required: true }, { type: "email" }]}>
                    <Input placeholder="example@school.edu.vn" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="identity" label="Số CCCD" rules={[{ required: true }]}>
                    <Input placeholder="Nhập số CCCD" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="address" label="Địa chỉ" rules={[{ required: true }]}>
                    <Input placeholder="Địa chỉ thường trú" />
                  </Form.Item>
                </Col>
              </Row>

              <Divider orientation="left" style={{ margin: "24px 0 16px 0", borderTopColor: "#e2e8f0" }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#475569" }}>Thông tin công tác</span>
              </Divider>
              <Row gutter={16}>
                <Col span={24}>
                  <Form.Item name="teacherPositionsId" label="Vị trí công tác" rules={[{ required: true }]}>
                    <Select
                      mode="multiple"
                      allowClear
                      options={positions.map((p) => ({ value: p.id, label: `${p.code} - ${p.name}` }))}
                      placeholder="Chọn các vị trí công tác"
                    />
                  </Form.Item>
                </Col>
              </Row>

              <Divider orientation="left" style={{ margin: "24px 0 16px 0", borderTopColor: "#e2e8f0" }}>
                <span style={{ fontSize: 14, fontWeight: 600, color: "#475569" }}>Học vị</span>
              </Divider>
              <Form.List name="degrees">
                {(fields, { add, remove }) => (
                  <>
                    <div style={{ textAlign: "right", marginBottom: 12 }}>
                      <Button type="default" onClick={() => add()} icon={<PlusOutlined />} size="small">
                        Thêm
                      </Button>
                    </div>
                    <Table
                      dataSource={fields}
                      pagination={false}
                      size="small"
                      columns={[
                        {
                          title: "Bậc",
                          key: "type",
                          render: (_, field) => (
                            <Form.Item {...field} name={[field.name, "type"]} noStyle>
                              <Input variant="borderless" placeholder="Bậc" />
                            </Form.Item>
                          ),
                        },
                        {
                          title: "Trường",
                          key: "school",
                          render: (_, field) => (
                            <Form.Item {...field} name={[field.name, "school"]} noStyle>
                              <Input variant="borderless" placeholder="Trường" />
                            </Form.Item>
                          ),
                        },
                        {
                          title: "Chuyên ngành",
                          key: "major",
                          render: (_, field) => (
                            <Form.Item {...field} name={[field.name, "major"]} noStyle>
                              <Input variant="borderless" placeholder="Chuyên ngành" />
                            </Form.Item>
                          ),
                        },
                        {
                          title: "Năm TN",
                          key: "year",
                          width: 100,
                          render: (_, field) => (
                            <Form.Item {...field} name={[field.name, "year"]} noStyle>
                              <Input type="number" variant="borderless" placeholder="Năm" />
                            </Form.Item>
                          ),
                        },
                        {
                          title: "Trạng thái",
                          key: "isGraduated",
                          render: (_, field) => (
                            <Form.Item {...field} name={[field.name, "isGraduated"]} valuePropName="checked" noStyle>
                              <Select variant="borderless" options={[{label: "Đã tốt nghiệp", value: true}, {label: "Chưa", value: false}]} />
                            </Form.Item>
                          ),
                        },
                      ]}
                    />
                  </>
                )}
              </Form.List>
            </Col>
          </Row>
        </Form>
      </Drawer>
    </div>
  );
}

