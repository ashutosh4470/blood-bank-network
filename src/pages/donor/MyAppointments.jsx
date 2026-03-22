import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, Empty, message, Row, Col,
  Statistic, Form, DatePicker, Select
} from 'antd'
import {
  CalendarOutlined, CheckCircleOutlined,
  CloseCircleOutlined, ClockCircleOutlined,
  PlusOutlined, MedicineBoxOutlined
} from '@ant-design/icons'
import { useLocation } from 'react-router-dom'
import {
  getMyAppointments,
  cancelAppointment,
  createAppointment
} from '../../api/appointmentApi'
import { getAllPublicHospitals } from '../../api/hospitalApi'
import { formatDateTime } from '../../utils/helpers'
import './MyAppointments.css'

const { Title, Text } = Typography

const statusConfig = {
  SCHEDULED: { color: 'blue', icon: <ClockCircleOutlined />, label: 'Scheduled' },
  COMPLETED: { color: 'green', icon: <CheckCircleOutlined />, label: 'Completed' },
  CANCELLED: { color: 'red', icon: <CloseCircleOutlined />, label: 'Cancelled' },
}

const MyAppointments = () => {
  const [form] = Form.useForm()
  const [appointments, setAppointments] = useState([])
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [createLoading, setCreateLoading] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [cancelModal, setCancelModal] = useState(false)
  const [createModal, setCreateModal] = useState(false)
  const location = useLocation()

  useEffect(() => {
    fetchData()

    // ← If navigated from Blood Requests page with state
    if (location.state?.requestId) {
      form.setFieldsValue({
        requestId: location.state.requestId,
        hospitalId: location.state.hospitalId,
      })
      setCreateModal(true)
    }
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [apptRes, hospRes] = await Promise.all([
        getMyAppointments(),
        getAllPublicHospitals(),
      ])
      setAppointments(apptRes.data.data || [])
      setHospitals(hospRes.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (values) => {
    try {
      setCreateLoading(true)
      await createAppointment({
        requestId: values.requestId,
        hospitalId: values.hospitalId,
        scheduledAt: values.scheduledAt.toISOString(),
      })
      message.success('Appointment created successfully! 🎉')
      setCreateModal(false)
      form.resetFields()
      fetchData()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to create appointment')
    } finally {
      setCreateLoading(false)
    }
  }

  const handleCancel = async () => {
    try {
      setCancelLoading(true)
      await cancelAppointment(selectedId)
      message.success('Appointment cancelled')
      setCancelModal(false)
      fetchData()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to cancel')
    } finally {
      setCancelLoading(false)
    }
  }

  const scheduled = appointments.filter(a => a.status === 'SCHEDULED')
  const completed = appointments.filter(a => a.status === 'COMPLETED')
  const cancelled = appointments.filter(a => a.status === 'CANCELLED')

  const columns = [
    {
      title: 'Hospital',
      dataIndex: 'hospitalName',
      key: 'hospitalName',
      render: (text) => (
        <div>
          <MedicineBoxOutlined style={{ color: '#C0392B', marginRight: 8 }} />
          <Text strong>{text}</Text>
        </div>
      ),
    },
    {
      title: 'Blood Group',
      dataIndex: 'bloodGroup',
      key: 'bloodGroup',
      render: (bg) => (
        <Tag color="red" style={{ fontWeight: 'bold', fontSize: 14 }}>
          {bg}
        </Tag>
      ),
    },
    {
      title: 'Scheduled Date',
      dataIndex: 'scheduledAt',
      key: 'scheduledAt',
      render: (date) => (
        <div>
          <CalendarOutlined style={{ color: '#888', marginRight: 6 }} />
          <Text>{formatDateTime(date)}</Text>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const config = statusConfig[status] || {}
        return (
          <Tag color={config.color} icon={config.icon} style={{ fontWeight: 'bold' }}>
            {config.label}
          </Tag>
        )
      },
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) =>
        record.status === 'SCHEDULED' ? (
          <Button
            danger size="small"
            onClick={() => {
              setSelectedId(record.id)
              setCancelModal(true)
            }}
          >
            Cancel
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="my-appointments">

      {/* Banner */}
      <div className="appointments-banner">
        <CalendarOutlined className="appointments-banner-icon" />
        <div style={{ flex: 1 }}>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            My Appointments
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Manage your blood donation appointments
          </Text>
        </div>
        <Button
          icon={<PlusOutlined />}
          onClick={() => setCreateModal(true)}
          style={{
            background: '#fff',
            color: '#2980b9',
            fontWeight: 'bold',
            border: 'none',
          }}
        >
          Book Appointment
        </Button>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={8}>
          <Card className="appt-stat-card">
            <Statistic
              title="Scheduled"
              value={scheduled.length}
              prefix={<ClockCircleOutlined style={{ color: '#2980b9' }} />}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="appt-stat-card">
            <Statistic
              title="Completed"
              value={completed.length}
              prefix={<CheckCircleOutlined style={{ color: '#27ae60' }} />}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="appt-stat-card">
            <Statistic
              title="Cancelled"
              value={cancelled.length}
              prefix={<CloseCircleOutlined style={{ color: '#C0392B' }} />}
              valueStyle={{ color: '#C0392B' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card className="appt-card" style={{ marginTop: 16 }}>
        {appointments.length > 0 ? (
          <Table
            columns={columns}
            dataSource={appointments}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            size="middle"
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div>
                <Text type="secondary">No appointments yet</Text>
                <br />
                <Button
                  type="primary"
                  size="small"
                  style={{ marginTop: 8 }}
                  onClick={() => setCreateModal(true)}
                >
                  Book Appointment
                </Button>
              </div>
            }
          />
        )}
      </Card>

      {/* ── Create Appointment Modal ── */}
      <Modal
        title={
          <span>
            <CalendarOutlined style={{ color: '#2980b9', marginRight: 8 }} />
            Book Donation Appointment
          </span>
        }
        open={createModal}
        onCancel={() => {
          setCreateModal(false)
          form.resetFields()
        }}
        footer={null}
        width={480}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          requiredMark={false}
          size="large"
        >
          <Form.Item
            name="requestId"
            label="Blood Request ID"
            rules={[{ required: true, message: 'Request ID is required' }]}
          >
            <Form.Item name="requestId" noStyle>
              <input
                style={{
                  width: '100%', padding: '8px 12px',
                  border: '1px solid #d9d9d9', borderRadius: 6,
                  fontSize: 14,
                }}
                placeholder="Paste Request ID here"
                onChange={(e) => form.setFieldValue('requestId', e.target.value)}
                value={form.getFieldValue('requestId') || ''}
              />
            </Form.Item>
          </Form.Item>

          <Form.Item
            name="hospitalId"
            label="Select Hospital"
            rules={[{ required: true, message: 'Please select hospital' }]}
          >
            <Select placeholder="Select hospital">
              {hospitals.map((h) => (
                <Select.Option key={h.id} value={h.id}>
                  🏥 {h.hospitalName} — {h.city}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="scheduledAt"
            label="Appointment Date & Time"
            rules={[{ required: true, message: 'Please select date and time' }]}
          >
            <DatePicker
              showTime
              style={{ width: '100%' }}
              placeholder="Select date and time"
              format="DD MMM YYYY HH:mm"
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => {
              setCreateModal(false)
              form.resetFields()
            }}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={createLoading}
              style={{ background: '#2980b9', borderColor: '#2980b9' }}
            >
              Book Appointment
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Cancel Modal */}
      <Modal
        title="Cancel Appointment"
        open={cancelModal}
        onOk={handleCancel}
        onCancel={() => setCancelModal(false)}
        confirmLoading={cancelLoading}
        okText="Yes, Cancel"
        okButtonProps={{ danger: true }}
      >
        <Text>Are you sure you want to cancel this appointment?</Text>
      </Modal>
    </div>
  )
}

export default MyAppointments
// ```

// ---

// ## ✅ Full Flow Now
// ```
// 1. Donor goes to Blood Requests  → /donor/requests
// 2. Sees matched requests with Accept button
// 3. Clicks Accept → confirms → accepted ✅
// 4. Accept button disappears → Book Appointment button appears
// 5. Clicks Book Appointment → navigates to /donor/appointments
// 6. Create Appointment modal opens automatically with pre-filled Request ID
// 7. Selects hospital + date → books appointment ✅
// 8. Hospital sees appointment → marks complete → donation recorded ✅