import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, Empty, message, Row, Col, Statistic
} from 'antd'
import {
  CalendarOutlined, CheckCircleOutlined,
  ClockCircleOutlined, CloseCircleOutlined
} from '@ant-design/icons'
import {
  getHospitalAppointments,
  completeAppointment
} from '../../api/appointmentApi'
import { formatDateTime } from '../../utils/helpers'
import './HospitalAppointments.css'

const { Title, Text } = Typography

const HospitalAppointments = () => {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [completeLoading, setCompleteLoading] = useState(null)
  const [confirmModal, setConfirmModal] = useState(false)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    fetchAppointments()
  }, [])

  const fetchAppointments = async () => {
    try {
      setLoading(true)
      const res = await getHospitalAppointments()
      setAppointments(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async () => {
    try {
      setCompleteLoading(selectedId)
      await completeAppointment(selectedId)
      message.success('Appointment completed! Donor history updated. 🎉')
      setConfirmModal(false)
      fetchAppointments()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed')
    } finally {
      setCompleteLoading(null)
    }
  }

  const scheduled = appointments.filter(a => a.status === 'SCHEDULED')
  const completed = appointments.filter(a => a.status === 'COMPLETED')
  const cancelled = appointments.filter(a => a.status === 'CANCELLED')

  const columns = [
    {
      title: 'Donor',
      dataIndex: 'donorName',
      key: 'donorName',
      render: (name) => <Text strong>{name}</Text>,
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
      title: 'Scheduled At',
      dataIndex: 'scheduledAt',
      key: 'scheduledAt',
      render: (d) => (
        <div>
          <CalendarOutlined style={{ color: '#8e44ad', marginRight: 6 }} />
          <Text>{formatDateTime(d)}</Text>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => (
        <Tag
          color={
            s === 'SCHEDULED' ? 'blue' :
            s === 'COMPLETED' ? 'green' : 'red'
          }
          icon={
            s === 'SCHEDULED' ? <ClockCircleOutlined /> :
            s === 'COMPLETED' ? <CheckCircleOutlined /> :
            <CloseCircleOutlined />
          }
          style={{ fontWeight: 'bold' }}
        >
          {s}
        </Tag>
      ),
    },
    {
      title: 'Completed At',
      dataIndex: 'completedAt',
      key: 'completedAt',
      render: (d) => d
        ? <Text type="success">{formatDateTime(d)}</Text>
        : <Text type="secondary">—</Text>,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) =>
        record.status === 'SCHEDULED' ? (
          <Button
            type="primary"
            size="small"
            icon={<CheckCircleOutlined />}
            onClick={() => {
              setSelectedId(record.id)
              setConfirmModal(true)
            }}
            style={{ background: '#27ae60', borderColor: '#27ae60' }}
          >
            Complete
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="hospital-appointments">

      {/* Banner */}
      <div className="ha-banner">
        <CalendarOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Donation Appointments
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Manage donor appointments and mark donations as complete
          </Text>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={8}>
          <Card className="ha-stat-card">
            <Statistic
              title="Scheduled"
              value={scheduled.length}
              prefix={<ClockCircleOutlined style={{ color: '#2980b9' }} />}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="ha-stat-card">
            <Statistic
              title="Completed"
              value={completed.length}
              prefix={<CheckCircleOutlined style={{ color: '#27ae60' }} />}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="ha-stat-card">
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
      <Card className="ha-card" style={{ marginTop: 16 }}>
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
            description="No appointments yet"
          />
        )}
      </Card>

      {/* Complete Confirmation */}
      <Modal
        title={
          <span>
            <CheckCircleOutlined style={{ color: '#27ae60', marginRight: 8 }} />
            Complete Appointment
          </span>
        }
        open={confirmModal}
        onOk={handleComplete}
        onCancel={() => setConfirmModal(false)}
        confirmLoading={!!completeLoading}
        okText="Yes, Mark Complete"
        okButtonProps={{
          style: { background: '#27ae60', borderColor: '#27ae60' }
        }}
      >
        <Text>
          Marking this appointment as complete will:
        </Text>
        <ul style={{ marginTop: 8, paddingLeft: 20 }}>
          <li>Add donation to donor's history</li>
          <li>Increment donor's total donation count</li>
          <li>Start 56-day cooldown for donor</li>
          <li>Award badge if milestone reached</li>
          <li>Send notification to donor</li>
        </ul>
      </Modal>
    </div>
  )
}

export default HospitalAppointments