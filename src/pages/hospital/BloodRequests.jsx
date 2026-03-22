import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, Empty, message, Row, Col,
  Statistic, Descriptions, List
} from 'antd'
import {
  FileTextOutlined, CheckCircleOutlined,
  EyeOutlined, UserOutlined
} from '@ant-design/icons'
import {
  getHospitalRequests,
  fulfillRequest,
  getActiveRequests
} from '../../api/requestApi'
import {
  formatDateTime, getStatusColor,
  getUrgencyColor, getBloodGroupColor
} from '../../utils/helpers'
import './BloodRequests.css'

const { Title, Text } = Typography

const BloodRequests = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [fulfillLoading, setFulfillLoading] = useState(null)
  const [selected, setSelected] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)
  const [fulfillId, setFulfillId] = useState(null)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const res = await getHospitalRequests()
      setRequests(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleFulfill = async () => {
    try {
      setFulfillLoading(fulfillId)
      await fulfillRequest(fulfillId)
      message.success('Request marked as fulfilled! ✅')
      setConfirmModal(false)
      fetchRequests()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed')
    } finally {
      setFulfillLoading(null)
    }
  }

  const columns = [
    {
      title: 'Blood Group',
      dataIndex: 'bloodGroup',
      key: 'bloodGroup',
      render: (bg) => (
        <div
          style={{
            background: getBloodGroupColor(bg),
            color: '#fff',
            fontWeight: 'bold',
            padding: '3px 12px',
            borderRadius: 6,
            display: 'inline-block',
            fontSize: 14,
          }}
        >
          {bg}
        </div>
      ),
    },
    {
      title: 'Recipient',
      dataIndex: 'recipientName',
      key: 'recipientName',
      render: (name) => <Text strong>{name}</Text>,
    },
    {
      title: 'Units',
      dataIndex: 'unitsNeeded',
      key: 'unitsNeeded',
      render: (u) => <Tag color="blue">{u} unit(s)</Tag>,
    },
    {
      title: 'Urgency',
      dataIndex: 'urgency',
      key: 'urgency',
      render: (u) => (
        <Tag color={getUrgencyColor(u)} style={{ fontWeight: 'bold' }}>
          {u}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => (
        <Tag color={getStatusColor(s)} style={{ fontWeight: 'bold' }}>
          {s}
        </Tag>
      ),
    },
    {
      title: 'Donors',
      dataIndex: 'matchedDonors',
      key: 'matchedDonors',
      render: (donors) => (
        <Tag color={donors?.length > 0 ? 'green' : 'red'}>
          {donors?.length || 0} matched
        </Tag>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => (
        <Text type="secondary" style={{ fontSize: 12 }}>
          {formatDateTime(d)}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            type="link"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => {
              setSelected(record)
              setModalOpen(true)
            }}
          >
            View
          </Button>
          {(record.status === 'MATCHED' || record.status === 'PENDING') && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setFulfillId(record.id)
                setConfirmModal(true)
              }}
              style={{ background: '#27ae60', borderColor: '#27ae60' }}
            >
              Fulfill
            </Button>
          )}
        </div>
      ),
    },
  ]

  const pending = requests.filter(r => r.status === 'PENDING').length
  const matched = requests.filter(r => r.status === 'MATCHED').length
  const fulfilled = requests.filter(r => r.status === 'FULFILLED').length

  return (
    <div className="blood-requests">

      {/* Banner */}
      <div className="blood-requests-banner">
        <FileTextOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Blood Requests
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Manage incoming blood requests and mark them as fulfilled
          </Text>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={8}>
          <Card className="br-stat-card">
            <Statistic
              title="Pending"
              value={pending}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="br-stat-card">
            <Statistic
              title="Matched"
              value={matched}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="br-stat-card">
            <Statistic
              title="Fulfilled"
              value={fulfilled}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card className="br-card" style={{ marginTop: 16 }}>
        {requests.length > 0 ? (
          <Table
            columns={columns}
            dataSource={requests}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            size="middle"
            scroll={{ x: 900 }}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No blood requests yet"
          />
        )}
      </Card>

      {/* Detail Modal */}
      <Modal
        title={
          <span>
            <FileTextOutlined style={{ color: '#C0392B', marginRight: 8 }} />
            Request Details
          </span>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={580}
      >
        {selected && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Blood Group">
                <div style={{
                  background: getBloodGroupColor(selected.bloodGroup),
                  color: '#fff', padding: '2px 10px',
                  borderRadius: 6, fontWeight: 'bold',
                  display: 'inline-block'
                }}>
                  {selected.bloodGroup}
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Units">
                {selected.unitsNeeded}
              </Descriptions.Item>
              <Descriptions.Item label="Recipient">
                {selected.recipientName}
              </Descriptions.Item>
              <Descriptions.Item label="Urgency">
                <Tag color={getUrgencyColor(selected.urgency)}>
                  {selected.urgency}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status" span={2}>
                <Tag color={getStatusColor(selected.status)}>
                  {selected.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Created" span={2}>
                {formatDateTime(selected.createdAt)}
              </Descriptions.Item>
            </Descriptions>

            {selected.matchedDonors?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <Title level={5}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  Matched Donors
                </Title>
                <List
                  dataSource={selected.matchedDonors}
                  renderItem={(d) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: '#C0392B', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            color: '#fff', fontWeight: 'bold'
                          }}>
                            {d.donorName?.charAt(0)}
                          </div>
                        }
                        title={d.donorName}
                        description={
                          <Tag color={
                            d.status === 'ACCEPTED' ? 'green' :
                            d.status === 'REJECTED' ? 'red' : 'blue'
                          }>
                            {d.status}
                          </Tag>
                        }
                      />
                    </List.Item>
                  )}
                />
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Fulfill Confirm Modal */}
      <Modal
        title={
          <span>
            <CheckCircleOutlined style={{ color: '#27ae60', marginRight: 8 }} />
            Confirm Fulfillment
          </span>
        }
        open={confirmModal}
        onOk={handleFulfill}
        onCancel={() => setConfirmModal(false)}
        confirmLoading={!!fulfillLoading}
        okText="Yes, Mark Fulfilled"
        okButtonProps={{ style: { background: '#27ae60', borderColor: '#27ae60' } }}
      >
        <Text>
          Are you sure you want to mark this blood request as fulfilled?
          The recipient will be notified via email and notification.
        </Text>
      </Modal>
    </div>
  )
}

export default BloodRequests