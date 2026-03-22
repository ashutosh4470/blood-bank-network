import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, Input, Row, Col, Statistic,
  Descriptions, List
} from 'antd'
import {
  FileTextOutlined, EyeOutlined,
  SearchOutlined, UserOutlined
} from '@ant-design/icons'
import { getAllRequestsAdmin } from '../../api/adminApi'
import {
  formatDateTime, getStatusColor,
  getUrgencyColor, getBloodGroupColor
} from '../../utils/helpers'
import './ManageRequests.css'

const { Title, Text } = Typography
const { Search } = Input

const ManageRequests = () => {
  const [requests, setRequests] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      setLoading(true)
      const res = await getAllRequestsAdmin()
      setRequests(res.data.data || [])
      setFiltered(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value) => {
    const lower = value.toLowerCase()
    setFiltered(requests.filter(r =>
      r.bloodGroup?.toLowerCase().includes(lower) ||
      r.recipientName?.toLowerCase().includes(lower) ||
      r.hospitalName?.toLowerCase().includes(lower) ||
      r.status?.toLowerCase().includes(lower)
    ))
  }

  const columns = [
    {
      title: 'Blood Group',
      dataIndex: 'bloodGroup',
      key: 'bloodGroup',
      render: (bg) => (
        <div style={{
          background: getBloodGroupColor(bg),
          color: '#fff', fontWeight: 'bold',
          padding: '3px 10px', borderRadius: 6,
          display: 'inline-block', fontSize: 14,
        }}>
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
      title: 'Hospital',
      dataIndex: 'hospitalName',
      key: 'hospitalName',
      render: (h) => <Text>{h}</Text>,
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
      filters: [
        { text: 'Low', value: 'LOW' },
        { text: 'Medium', value: 'MEDIUM' },
        { text: 'Critical', value: 'CRITICAL' },
      ],
      onFilter: (value, record) => record.urgency === value,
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
      filters: [
        { text: 'Pending', value: 'PENDING' },
        { text: 'Matched', value: 'MATCHED' },
        { text: 'Fulfilled', value: 'FULFILLED' },
        { text: 'Expired', value: 'EXPIRED' },
      ],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: 'Donors',
      dataIndex: 'matchedDonors',
      key: 'matchedDonors',
      render: (donors) => (
        <Tag color={donors?.length > 0 ? 'green' : 'default'}>
          {donors?.length || 0}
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
      title: 'Action',
      key: 'action',
      render: (_, record) => (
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
      ),
    },
  ]

  const pending = requests.filter(r => r.status === 'PENDING').length
  const matched = requests.filter(r => r.status === 'MATCHED').length
  const fulfilled = requests.filter(r => r.status === 'FULFILLED').length
  const expired = requests.filter(r => r.status === 'EXPIRED').length

  return (
    <div className="manage-requests">

      {/* Banner */}
      <div className="mr-banner">
        <FileTextOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            All Blood Requests
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Monitor all blood requests across the platform
          </Text>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={12} sm={6}>
          <Card className="mr-stat-card">
            <Statistic
              title="Pending"
              value={pending}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="mr-stat-card">
            <Statistic
              title="Matched"
              value={matched}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="mr-stat-card">
            <Statistic
              title="Fulfilled"
              value={fulfilled}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="mr-stat-card">
            <Statistic
              title="Expired"
              value={expired}
              valueStyle={{ color: '#C0392B' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card className="mr-card" style={{ marginTop: 16 }}>
        <div className="mr-toolbar">
          <Search
            placeholder="Search by blood group, recipient, hospital..."
            allowClear
            onSearch={handleSearch}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ maxWidth: 400 }}
            prefix={<SearchOutlined />}
          />
          <Text type="secondary">Total: {filtered.length}</Text>
        </div>

        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          size="middle"
          scroll={{ x: 1000 }}
        />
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
        width={600}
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
              <Descriptions.Item label="Hospital">
                {selected.hospitalName}
              </Descriptions.Item>
              <Descriptions.Item label="Urgency">
                <Tag color={getUrgencyColor(selected.urgency)}>
                  {selected.urgency}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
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

            {selected.matchedDonors?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <Title level={5}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  Matched Donors ({selected.matchedDonors.length})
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
    </div>
  )
}

export default ManageRequests