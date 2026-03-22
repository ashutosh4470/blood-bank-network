import { useState, useEffect } from 'react'
import {
  Card, Row, Col, Typography, Tag, Button,
  Statistic, List, Empty, Spin, Progress, Alert
} from 'antd'
import {
  MedicineBoxOutlined, DatabaseOutlined, FileTextOutlined,
  CalendarOutlined, WarningOutlined, CheckCircleOutlined,
  ClockCircleOutlined, ArrowRightOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getMyHospital, getInventory } from '../../api/hospitalApi'
import { getHospitalRequests } from '../../api/requestApi'
import { getHospitalAppointments } from '../../api/appointmentApi'
import useAuthStore from '../../store/authStore'
import { formatDateTime, getStatusColor, getUrgencyColor } from '../../utils/helpers'
import './HospitalDashboard.css'

const { Title, Text } = Typography

const HospitalDashboard = () => {
  const [hospital, setHospital] = useState(null)
  const [inventory, setInventory] = useState({})
  const [requests, setRequests] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [hospitalRes, inventoryRes, requestsRes, appointmentsRes] =
        await Promise.all([
          getMyHospital(),
          getInventory(),
          getHospitalRequests(),
          getHospitalAppointments(),
        ])
      setHospital(hospitalRes.data.data)
      setInventory(inventoryRes.data.data || {})
      setRequests(requestsRes.data.data || [])
      setAppointments(appointmentsRes.data.data || [])
    } catch (err) {
      if (err.response?.status === 404) {
        setHospital(null)
      }
    } finally {
      setLoading(false)
    }
  }

  const getLowStockItems = () =>
    Object.entries(inventory).filter(([_, units]) => units < 3)

  const getInventoryColor = (units) => {
    if (units === 0) return '#e74c3c'
    if (units < 3) return '#e67e22'
    if (units < 6) return '#f39c12'
    return '#27ae60'
  }

  const getInventoryStatus = (units) => {
    if (units === 0) return 'Critical'
    if (units < 3) return 'Low'
    if (units < 6) return 'Medium'
    return 'Good'
  }

  const pendingRequests = requests.filter(r => r.status === 'PENDING')
  const matchedRequests = requests.filter(r => r.status === 'MATCHED')
  const scheduledAppts = appointments.filter(a => a.status === 'SCHEDULED')

  if (loading) {
    return (
      <div className="hospital-loading">
        <Spin size="large" tip="Loading dashboard..." />
      </div>
    )
  }

  if (!hospital) {
    return (
      <div className="hospital-no-profile">
        <Card className="no-profile-card">
          <MedicineBoxOutlined style={{ fontSize: 64, color: '#C0392B' }} />
          <Title level={3} style={{ marginTop: 16 }}>
            Register Your Hospital
          </Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
            Set up your hospital profile to start managing blood requests!
          </Text>
          <Button
            type="primary"
            size="large"
            onClick={() => navigate('/hospital/profile')}
          >
            Register Hospital
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="hospital-dashboard">

      {/* Welcome Banner */}
      <div className="hospital-banner">
        <div className="hospital-banner-left">
          <MedicineBoxOutlined style={{ fontSize: 48, color: '#fff' }} />
          <div>
            <Title level={3} style={{ margin: 0, color: '#fff' }}>
              {hospital.hospitalName}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
              📍 {hospital.city} — {hospital.contactNumber}
            </Text>
            <div style={{ marginTop: 6 }}>
              <Tag color={hospital.isVerified ? 'green' : 'orange'}>
                {hospital.isVerified ? '✅ Verified' : '⏳ Pending Verification'}
              </Tag>
            </div>
          </div>
        </div>
        <Button
          onClick={() => navigate('/hospital/inventory')}
          style={{
            background: '#fff',
            color: '#8e44ad',
            fontWeight: 'bold',
            border: 'none',
            height: 44,
          }}
          icon={<DatabaseOutlined />}
        >
          Manage Inventory
        </Button>
      </div>

      {/* Low Stock Alert */}
      {getLowStockItems().length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message={
            <Text strong>
              ⚠️ Low Stock Alert — {getLowStockItems().length} blood group(s) critically low!
            </Text>
          }
          description={
            <Text>
              {getLowStockItems().map(([bg, units]) =>
                `${bg}: ${units} unit(s)`
              ).join(' | ')}
            </Text>
          }
          style={{ marginTop: 16, borderRadius: 10 }}
        />
      )}

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={12} sm={6}>
          <Card className="hospital-stat-card">
            <Statistic
              title="Total Requests"
              value={requests.length}
              prefix={<FileTextOutlined style={{ color: '#C0392B' }} />}
              valueStyle={{ color: '#C0392B' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="hospital-stat-card">
            <Statistic
              title="Pending"
              value={pendingRequests.length}
              prefix={<ClockCircleOutlined style={{ color: '#e67e22' }} />}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="hospital-stat-card">
            <Statistic
              title="Matched"
              value={matchedRequests.length}
              prefix={<CheckCircleOutlined style={{ color: '#2980b9' }} />}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card className="hospital-stat-card">
            <Statistic
              title="Appointments"
              value={scheduledAppts.length}
              prefix={<CalendarOutlined style={{ color: '#8e44ad' }} />}
              valueStyle={{ color: '#8e44ad' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>

        {/* Blood Inventory Overview */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <DatabaseOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
                Blood Inventory
              </span>
            }
            extra={
              <Button
                type="link"
                onClick={() => navigate('/hospital/inventory')}
              >
                Update <ArrowRightOutlined />
              </Button>
            }
            className="hospital-card"
          >
            <div className="inventory-grid">
              {Object.entries(inventory).map(([bg, units]) => (
                <div key={bg} className="inventory-item">
                  <div
                    className="inventory-bg-label"
                    style={{ background: getInventoryColor(units) }}
                  >
                    {bg}
                  </div>
                  <Progress
                    percent={Math.min((units / 20) * 100, 100)}
                    strokeColor={getInventoryColor(units)}
                    showInfo={false}
                    size="small"
                  />
                  <div className="inventory-details">
                    <Text strong style={{ color: getInventoryColor(units) }}>
                      {units} units
                    </Text>
                    <Tag
                      color={
                        units === 0 ? 'red' :
                        units < 3 ? 'orange' :
                        units < 6 ? 'gold' : 'green'
                      }
                      style={{ fontSize: 10 }}
                    >
                      {getInventoryStatus(units)}
                    </Tag>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>

        {/* Recent Requests */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <FileTextOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                Recent Blood Requests
              </span>
            }
            extra={
              <Button
                type="link"
                onClick={() => navigate('/hospital/requests')}
              >
                View All <ArrowRightOutlined />
              </Button>
            }
            className="hospital-card"
          >
            {requests.length > 0 ? (
              <List
                dataSource={requests.slice(0, 5)}
                renderItem={(item) => (
                  <List.Item className="request-list-item">
                    <div className="request-item-content">
                      <div className="request-item-top">
                        <Tag
                          style={{
                            fontWeight: 'bold',
                            fontSize: 14,
                            background: '#C0392B',
                            color: '#fff',
                            border: 'none',
                          }}
                        >
                          {item.bloodGroup}
                        </Tag>
                        <Tag color={getStatusColor(item.status)}>
                          {item.status}
                        </Tag>
                        <Tag color={getUrgencyColor(item.urgency)}>
                          {item.urgency}
                        </Tag>
                      </div>
                      <Text type="secondary" style={{ fontSize: 13 }}>
                        👤 {item.recipientName} • {item.unitsNeeded} unit(s)
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {formatDateTime(item.createdAt)}
                      </Text>
                    </div>
                  </List.Item>
                )}
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No requests yet"
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Upcoming Appointments */}
      {scheduledAppts.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24}>
            <Card
              title={
                <span>
                  <CalendarOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
                  Upcoming Appointments
                </span>
              }
              extra={
                <Button
                  type="link"
                  onClick={() => navigate('/hospital/appointments')}
                >
                  View All <ArrowRightOutlined />
                </Button>
              }
              className="hospital-card"
            >
              <Row gutter={[12, 12]}>
                {scheduledAppts.slice(0, 4).map((appt) => (
                  <Col xs={24} sm={12} key={appt.id}>
                    <div className="upcoming-appt-card">
                      <div className="upcoming-appt-top">
                        <Tag color="red" style={{ fontWeight: 'bold' }}>
                          {appt.bloodGroup}
                        </Tag>
                        <Tag color="blue">Scheduled</Tag>
                      </div>
                      <Text strong>{appt.donorName}</Text>
                      <Text type="secondary" style={{ display: 'block', fontSize: 13 }}>
                        📅 {formatDateTime(appt.scheduledAt)}
                      </Text>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>
          </Col>
        </Row>
      )}

      {/* Quick Actions */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="Quick Actions" className="hospital-card">
            <Row gutter={[12, 12]}>
              <Col xs={12} sm={6}>
                <Button
                  block size="large"
                  icon={<MedicineBoxOutlined />}
                  onClick={() => navigate('/hospital/profile')}
                  style={{ height: 56 }}
                >
                  Hospital Profile
                </Button>
              </Col>
              <Col xs={12} sm={6}>
                <Button
                  block size="large" type="primary"
                  icon={<DatabaseOutlined />}
                  onClick={() => navigate('/hospital/inventory')}
                  style={{ height: 56 }}
                >
                  Blood Inventory
                </Button>
              </Col>
              <Col xs={12} sm={6}>
                <Button
                  block size="large"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate('/hospital/requests')}
                  style={{ height: 56 }}
                >
                  Blood Requests
                </Button>
              </Col>
              <Col xs={12} sm={6}>
                <Button
                  block size="large"
                  icon={<CalendarOutlined />}
                  onClick={() => navigate('/hospital/appointments')}
                  style={{ height: 56 }}
                >
                  Appointments
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default HospitalDashboard