import { useState, useEffect } from 'react'
import {
  Card, Row, Col, Typography, Tag, Button,
  Statistic, List, Empty, Spin, Badge
} from 'antd'
import {
  HeartOutlined, PlusOutlined, FileTextOutlined,
  ClockCircleOutlined, CheckCircleOutlined,
  CloseCircleOutlined, BellOutlined, ArrowRightOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getMyRequests } from '../../api/requestApi'
import { getMyNotifications } from '../../api/notificationApi'
import useAuthStore from '../../store/authStore'
import {
  formatDateTime, getStatusColor,
  getUrgencyColor, getBloodGroupColor
} from '../../utils/helpers'
import './RecipientDashboard.css'

const { Title, Text } = Typography

const RecipientDashboard = () => {
  const [requests, setRequests] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [reqRes, notifRes] = await Promise.all([
        getMyRequests(),
        getMyNotifications(),
      ])
      setRequests(reqRes.data.data || [])
      setNotifications(notifRes.data.data?.slice(0, 5) || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const pending = requests.filter(r => r.status === 'PENDING')
  const matched = requests.filter(r => r.status === 'MATCHED')
  const fulfilled = requests.filter(r => r.status === 'FULFILLED')
  const expired = requests.filter(r => r.status === 'EXPIRED')

  if (loading) {
    return (
      <div className="recipient-loading">
        <Spin size="large" tip="Loading dashboard..." />
      </div>
    )
  }

  return (
    <div className="recipient-dashboard">

      {/* Welcome Banner */}
      <div className="recipient-banner">
        <div className="recipient-banner-left">
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Welcome, {user?.name}! 👋
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15 }}>
            Need blood? We'll find donors near you instantly 🩸
          </Text>
        </div>
        <Button
          size="large"
          icon={<PlusOutlined />}
          onClick={() => navigate('/recipient/request')}
          style={{
            background: '#fff',
            color: '#C0392B',
            fontWeight: 'bold',
            border: 'none',
            height: 48,
          }}
        >
          New Blood Request
        </Button>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={12} sm={6}>
          <Card className="recipient-stat-card">
            <Statistic
              title="Total Requests"
              value={requests.length}
              prefix={<FileTextOutlined style={{ color: '#2c3e50' }} />}
              valueStyle={{ color: '#2c3e50' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="recipient-stat-card">
            <Statistic
              title="Pending"
              value={pending.length}
              prefix={<ClockCircleOutlined style={{ color: '#e67e22' }} />}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="recipient-stat-card">
            <Statistic
              title="Matched"
              value={matched.length}
              prefix={<HeartOutlined style={{ color: '#2980b9' }} />}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="recipient-stat-card">
            <Statistic
              title="Fulfilled"
              value={fulfilled.length}
              prefix={<CheckCircleOutlined style={{ color: '#27ae60' }} />}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>

        {/* Active Requests */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <span>
                <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                Active Requests
                <Badge
                  count={pending.length + matched.length}
                  style={{ background: '#C0392B', marginLeft: 8 }}
                />
              </span>
            }
            extra={
              <Button
                type="link"
                onClick={() => navigate('/recipient/requests')}
              >
                View All <ArrowRightOutlined />
              </Button>
            }
            className="recipient-card"
          >
            {[...pending, ...matched].length > 0 ? (
              <List
                dataSource={[...pending, ...matched].slice(0, 5)}
                renderItem={(item) => (
                  <List.Item className="request-list-item">
                    <div className="request-list-content">
                      <div className="request-list-top">
                        <div
                          className="request-blood-group"
                          style={{ background: getBloodGroupColor(item.bloodGroup) }}
                        >
                          {item.bloodGroup}
                        </div>
                        <Tag color={getStatusColor(item.status)}>
                          {item.status}
                        </Tag>
                        <Tag color={getUrgencyColor(item.urgency)}>
                          {item.urgency}
                        </Tag>
                      </div>
                      <div className="request-list-bottom">
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          🏥 {item.hospitalName}
                        </Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatDateTime(item.createdAt)}
                        </Text>
                      </div>
                      {item.matchedDonors?.length > 0 && (
                        <Text style={{ fontSize: 13, color: '#27ae60' }}>
                          ✅ {item.matchedDonors.length} donor(s) matched
                        </Text>
                      )}
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <Text type="secondary">No active requests</Text>
                    <br />
                    <Button
                      type="primary"
                      size="small"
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
        </Col>

        {/* Notifications */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span>
                <BellOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                Notifications
              </span>
            }
            className="recipient-card"
          >
            {notifications.length > 0 ? (
              <List
                dataSource={notifications}
                renderItem={(item) => (
                  <List.Item className="notif-list-item">
                    <div className="notif-list-content">
                      <Text style={{ fontSize: 13 }}>{item.message}</Text>
                      <Text
                        type="secondary"
                        style={{ fontSize: 11, display: 'block', marginTop: 2 }}
                      >
                        {formatDateTime(item.createdAt)}
                      </Text>
                    </div>
                    {!item.isRead && <Badge status="processing" />}
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No notifications yet"
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="Quick Actions" className="recipient-card">
            <Row gutter={[12, 12]}>
              <Col xs={12} sm={8}>
                <Button
                  block
                  type="primary"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/recipient/request')}
                  style={{ height: 56 }}
                >
                  New Request
                </Button>
              </Col>
              <Col xs={12} sm={8}>
                <Button
                  block
                  size="large"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate('/recipient/requests')}
                  style={{ height: 56 }}
                >
                  My Requests
                </Button>
              </Col>
              <Col xs={12} sm={8}>
                <Button
                  block
                  size="large"
                  icon={<BellOutlined />}
                  style={{ height: 56 }}
                >
                  Notifications
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default RecipientDashboard