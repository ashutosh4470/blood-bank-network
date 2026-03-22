import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, Empty, message, Row, Col,
  Statistic, Descriptions, Badge
} from 'antd'
import {
  HeartOutlined, CheckCircleOutlined,
  ClockCircleOutlined, EyeOutlined,
  ExclamationCircleOutlined, CalendarOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  getMatchedRequestsForDonor,
  acceptRequest
} from '../../api/requestApi'
import { getMyDonorProfile } from '../../api/donorApi'
import {
  formatDateTime, getStatusColor,
  getUrgencyColor, getBloodGroupColor
} from '../../utils/helpers'
import './DonorRequests.css'

const { Title, Text } = Typography

const DonorRequests = () => {
  const [requests, setRequests] = useState([])
  const [donorProfile, setDonorProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [acceptLoading, setAcceptLoading] = useState(null)
  const [selected, setSelected] = useState(null)
  const [detailModal, setDetailModal] = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [requestsRes, profileRes] = await Promise.all([
        getMatchedRequestsForDonor(),
        getMyDonorProfile(),
      ])
      setRequests(requestsRes.data.data || [])
      setDonorProfile(profileRes.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = async () => {
    try {
      setAcceptLoading(confirmId)
      await acceptRequest(confirmId)
      message.success('Request accepted! Now create an appointment. 🎉')
      setConfirmModal(false)
      fetchData()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to accept')
    } finally {
      setAcceptLoading(null)
    }
  }

  // ← Key fix: check if THIS donor already accepted
  const getMyStatus = (request) => {
    if (!donorProfile || !request.matchedDonors) return 'NOTIFIED'
    const myMatch = request.matchedDonors.find(
      (m) => m.donorId === donorProfile.id
    )
    return myMatch?.status || 'NOTIFIED'
  }

  const isAccepted = (request) => getMyStatus(request) === 'ACCEPTED'

  const columns = [
    {
      title: 'Blood Group',
      dataIndex: 'bloodGroup',
      key: 'bloodGroup',
      render: (bg) => (
        <div style={{
          background: getBloodGroupColor(bg),
          color: '#fff', fontWeight: 'bold',
          padding: '4px 12px', borderRadius: 6,
          display: 'inline-block', fontSize: 15,
        }}>
          {bg}
        </div>
      ),
    },
    {
      title: 'Hospital',
      dataIndex: 'hospitalName',
      key: 'hospitalName',
      render: (h) => <Text strong>{h}</Text>,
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
      title: 'Request Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => (
        <Tag color={getStatusColor(s)} style={{ fontWeight: 'bold' }}>
          {s}
        </Tag>
      ),
    },
    {
      title: 'My Status',       // ← New column
      key: 'myStatus',
      render: (_, record) => {
        const status = getMyStatus(record)
        return (
          <Tag
            color={status === 'ACCEPTED' ? 'green' : 'blue'}
            style={{ fontWeight: 'bold' }}
          >
            {status === 'ACCEPTED' ? '✅ Accepted' : '🔔 Notified'}
          </Tag>
        )
      },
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
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelected(record)
              setDetailModal(true)
            }}
          >
            View
          </Button>

          {/* ← Only show Accept if NOT already accepted */}
          {!isAccepted(record) &&
           record.status !== 'FULFILLED' &&
           record.status !== 'EXPIRED' && (
            <Button
              type="primary"
              size="small"
              icon={<CheckCircleOutlined />}
              loading={acceptLoading === record.id}
              onClick={() => {
                setConfirmId(record.id)
                setConfirmModal(true)
              }}
              style={{ background: '#27ae60', borderColor: '#27ae60' }}
            >
              Accept
            </Button>
          )}

          {/* ← Show Create Appointment if accepted */}
          {isAccepted(record) && (
            <Button
              type="primary"
              size="small"
              icon={<CalendarOutlined />}
              onClick={() => navigate('/donor/appointments', {
                state: {
                  requestId: record.id,
                  hospitalId: record.hospitalId,
                  bloodGroup: record.bloodGroup
                }
              })}
            >
              Book Appointment
            </Button>
          )}
        </div>
      ),
    },
  ]

  const total = requests.length
  const accepted = requests.filter(r => isAccepted(r)).length
  const pending = requests.filter(r => !isAccepted(r) && r.status !== 'FULFILLED').length

  return (
    <div className="donor-requests">

      {/* Banner */}
      <div className="donor-requests-banner">
        <HeartOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Blood Requests For You
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            These are blood requests where you have been matched as a donor
          </Text>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={8}>
          <Card className="dr-stat-card">
            <Statistic
              title="Total Matched"
              value={total}
              prefix={<HeartOutlined style={{ color: '#C0392B' }} />}
              valueStyle={{ color: '#C0392B' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="dr-stat-card">
            <Statistic
              title="Awaiting Action"
              value={pending}
              prefix={<ClockCircleOutlined style={{ color: '#e67e22' }} />}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="dr-stat-card">
            <Statistic
              title="Accepted"
              value={accepted}
              prefix={<CheckCircleOutlined style={{ color: '#27ae60' }} />}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Info Banner */}
      {requests.length > 0 && (
        <div className="dr-info-banner">
          <ExclamationCircleOutlined
            style={{ color: '#C0392B', fontSize: 18, marginRight: 10 }}
          />
          <Text>
            <Text strong>How it works: </Text>
            1. Click <Text strong style={{ color: '#27ae60' }}>Accept</Text> on a request →
            2. Click <Text strong style={{ color: '#2980b9' }}>Book Appointment</Text> to schedule your visit →
            3. Visit hospital → Hospital marks donation complete ✅
          </Text>
        </div>
      )}

      {/* Table */}
      <Card className="dr-card" style={{ marginTop: 16 }}>
        {requests.length > 0 ? (
          <Table
            columns={columns}
            dataSource={requests}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            size="middle"
            scroll={{ x: 1000 }}
            rowClassName={(record) =>
              record.urgency === 'CRITICAL' ? 'critical-row' : ''
            }
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={
              <div style={{ textAlign: 'center' }}>
                <Text type="secondary" style={{ fontSize: 15 }}>
                  No blood requests matched to you yet
                </Text>
                <br />
                <Text type="secondary" style={{ fontSize: 13 }}>
                  Make sure your profile is Available and location is up to date
                </Text>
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
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={
          selected && !isAccepted(selected) &&
          selected.status !== 'FULFILLED' &&
          selected.status !== 'EXPIRED' ? (
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setConfirmId(selected.id)
                setDetailModal(false)
                setConfirmModal(true)
              }}
              style={{ background: '#27ae60', borderColor: '#27ae60' }}
            >
              Accept This Request
            </Button>
          ) : null
        }
        width={560}
      >
        {selected && (
          <div>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="Blood Group">
                <div style={{
                  background: getBloodGroupColor(selected.bloodGroup),
                  color: '#fff', padding: '2px 12px',
                  borderRadius: 6, fontWeight: 'bold',
                  display: 'inline-block',
                }}>
                  {selected.bloodGroup}
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Units">
                {selected.unitsNeeded}
              </Descriptions.Item>
              <Descriptions.Item label="Hospital" span={2}>
                🏥 {selected.hospitalName}
              </Descriptions.Item>
              <Descriptions.Item label="Recipient">
                {selected.recipientName}
              </Descriptions.Item>
              <Descriptions.Item label="Urgency">
                <Tag color={getUrgencyColor(selected.urgency)}>
                  {selected.urgency}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="My Status" span={2}>
                <Tag color={isAccepted(selected) ? 'green' : 'blue'}>
                  {isAccepted(selected) ? '✅ Accepted' : '🔔 Notified'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Created" span={2}>
                {formatDateTime(selected.createdAt)}
              </Descriptions.Item>
            </Descriptions>

            {isAccepted(selected) && (
              <div className="dr-modal-note">
                <Text type="secondary" style={{ fontSize: 13 }}>
                  ✅ You accepted this request! Now click{' '}
                  <Text
                    strong
                    style={{ color: '#2980b9', cursor: 'pointer' }}
                    onClick={() => {
                      setDetailModal(false)
                      navigate('/donor/appointments', {
                        state: {
                          requestId: selected.id,
                          hospitalId: selected.hospitalId,
                          bloodGroup: selected.bloodGroup,
                        }
                      })
                    }}
                  >
                    Book Appointment
                  </Text>{' '}
                  to schedule your hospital visit.
                </Text>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirm Modal */}
      <Modal
        title={
          <span>
            <CheckCircleOutlined style={{ color: '#27ae60', marginRight: 8 }} />
            Confirm Acceptance
          </span>
        }
        open={confirmModal}
        onOk={handleAccept}
        onCancel={() => setConfirmModal(false)}
        confirmLoading={!!acceptLoading}
        okText="Yes, I'll Donate"
        okButtonProps={{
          style: { background: '#27ae60', borderColor: '#27ae60' }
        }}
      >
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <HeartOutlined style={{ fontSize: 48, color: '#C0392B' }} />
          <Title level={4} style={{ marginTop: 12 }}>
            Confirm Blood Donation
          </Title>
          <Text type="secondary">
            By accepting you commit to visiting the hospital.
            Please book an appointment after accepting.
          </Text>
        </div>
      </Modal>
    </div>
  )
}

export default DonorRequests