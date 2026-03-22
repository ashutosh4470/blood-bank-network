import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Empty, Statistic, Row, Col, Modal,
  Descriptions, List, Badge
} from 'antd'
import {
  HeartOutlined, EyeOutlined, ClockCircleOutlined,
  CheckCircleOutlined, CloseCircleOutlined, UserOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getMyRequests } from '../../api/requestApi'
import {
  formatDateTime, getStatusColor,
  getUrgencyColor, getBloodGroupColor
} from '../../utils/helpers'
import './MyRequests.css'

const { Title, Text } = Typography

const MyRequests = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const res = await getMyRequests()
      setRequests(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    {
      title: 'Blood Group',
      dataIndex: 'bloodGroup',
      key: 'bloodGroup',
      render: (bg) => (
        <div
          className="blood-group-tag"
          style={{ background: getBloodGroupColor(bg) }}
        >
          {bg}
        </div>
      ),
    },
    {
      title: 'Hospital',
      dataIndex: 'hospitalName',
      key: 'hospitalName',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Units',
      dataIndex: 'unitsNeeded',
      key: 'unitsNeeded',
      render: (units) => <Tag color="blue">{units} unit(s)</Tag>,
    },
    {
      title: 'Urgency',
      dataIndex: 'urgency',
      key: 'urgency',
      render: (urgency) => (
        <Tag color={getUrgencyColor(urgency)} style={{ fontWeight: 'bold' }}>
          {urgency}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)} style={{ fontWeight: 'bold' }}>
          {status}
        </Tag>
      ),
    },
    {
      title: 'Donors',
      dataIndex: 'matchedDonors',
      key: 'matchedDonors',
      render: (donors) => (
        <Badge
          count={donors?.length || 0}
          style={{
            background: donors?.length > 0 ? '#27ae60' : '#ccc'
          }}
          showZero
        />
      ),
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {formatDateTime(date)}
        </Text>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => {
            setSelected(record)
            setModalOpen(true)
          }}
        >
          Details
        </Button>
      ),
    },
  ]

  const pending = requests.filter(r => r.status === 'PENDING').length
  const matched = requests.filter(r => r.status === 'MATCHED').length
  const fulfilled = requests.filter(r => r.status === 'FULFILLED').length

  return (
    <div className="my-requests">

      {/* Banner */}
      <div className="requests-banner">
        <HeartOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            My Blood Requests
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Track all your blood requests and donor matches
          </Text>
        </div>
        <Button
          style={{
            background: '#fff',
            color: '#C0392B',
            fontWeight: 'bold',
            border: 'none',
            marginLeft: 'auto'
          }}
          onClick={() => navigate('/recipient/request')}
        >
          + New Request
        </Button>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={12} sm={6}>
          <Card className="requests-stat-card">
            <Statistic
              title="Total"
              value={requests.length}
              valueStyle={{ color: '#2c3e50' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="requests-stat-card">
            <Statistic
              title="Pending"
              value={pending}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="requests-stat-card">
            <Statistic
              title="Matched"
              value={matched}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="requests-stat-card">
            <Statistic
              title="Fulfilled"
              value={fulfilled}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Requests Table */}
      <Card
        title={
          <span>
            <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
            All Requests
          </span>
        }
        className="requests-card"
        style={{ marginTop: 16 }}
      >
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
            description={
              <div>
                <Text type="secondary">No requests yet</Text>
                <br />
                <Button
                  type="primary"
                  style={{ marginTop: 8 }}
                  onClick={() => navigate('/recipient/request')}
                >
                  Create Blood Request
                </Button>
              </div>
            }
          />
        )}
      </Card>

      {/* Detail Modal */}
      <Modal
        title={
          <span>
            <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
            Request Details
          </span>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={600}
      >
        {selected && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Blood Group" span={1}>
                <div
                  style={{
                    background: getBloodGroupColor(selected.bloodGroup),
                    color: '#fff',
                    padding: '2px 12px',
                    borderRadius: 6,
                    fontWeight: 'bold',
                    display: 'inline-block',
                  }}
                >
                  {selected.bloodGroup}
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Units" span={1}>
                {selected.unitsNeeded}
              </Descriptions.Item>
              <Descriptions.Item label="Hospital" span={2}>
                {selected.hospitalName}
              </Descriptions.Item>
              <Descriptions.Item label="Urgency" span={1}>
                <Tag color={getUrgencyColor(selected.urgency)}>
                  {selected.urgency}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status" span={1}>
                <Tag color={getStatusColor(selected.status)}>
                  {selected.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Created" span={2}>
                {formatDateTime(selected.createdAt)}
              </Descriptions.Item>
              {selected.fulfilledAt && (
                <Descriptions.Item label="Fulfilled" span={2}>
                  {formatDateTime(selected.fulfilledAt)}
                </Descriptions.Item>
              )}
            </Descriptions>

            {/* Matched Donors */}
            {selected.matchedDonors?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <Title level={5}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  Matched Donors ({selected.matchedDonors.length})
                </Title>
                <List
                  dataSource={selected.matchedDonors}
                  renderItem={(donor) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <div style={{
                            width: 36, height: 36,
                            borderRadius: '50%',
                            background: '#C0392B',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#fff',
                            fontWeight: 'bold',
                          }}>
                            {donor.donorName?.charAt(0)}
                          </div>
                        }
                        title={donor.donorName}
                        description={
                          <Tag color={
                            donor.status === 'ACCEPTED' ? 'green' :
                            donor.status === 'REJECTED' ? 'red' : 'blue'
                          }>
                            {donor.status}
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
    </div>
  )
}

export default MyRequests