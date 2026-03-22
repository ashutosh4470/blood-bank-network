import { useState, useEffect } from 'react'
import {
  Card, Row, Col, Typography, Statistic,
  Spin, Alert, List, Tag, Button
} from 'antd'
import {
  TeamOutlined, HeartOutlined, BankOutlined,
  FileTextOutlined, CheckCircleOutlined,
  ClockCircleOutlined, CloseCircleOutlined,
  WarningOutlined, ArrowRightOutlined,
  CalendarOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getDashboardStats, getPendingHospitals } from '../../api/adminApi'
import {
  Chart as ChartJS,
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale,
  BarElement, Title as ChartTitle
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import './AdminDashboard.css'

ChartJS.register(
  ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale,
  BarElement, ChartTitle
)

const { Title, Text } = Typography

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [pendingHospitals, setPendingHospitals] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [statsRes, pendingRes] = await Promise.all([
        getDashboardStats(),
        getPendingHospitals(),
      ])
      setStats(statsRes.data.data)
      setPendingHospitals(pendingRes.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="admin-loading">
        <Spin size="large" tip="Loading dashboard..." />
      </div>
    )
  }

  // Doughnut chart — Request status
  const requestChartData = {
    labels: ['Pending', 'Matched', 'Fulfilled', 'Expired'],
    datasets: [{
      data: [
        stats?.pendingRequests || 0,
        stats?.matchedRequests || 0,
        stats?.fulfilledRequests || 0,
        stats?.expiredRequests || 0,
      ],
      backgroundColor: ['#e67e22', '#2980b9', '#27ae60', '#e74c3c'],
      borderWidth: 0,
    }],
  }

  // Bar chart — Platform overview
  const overviewChartData = {
    labels: ['Users', 'Donors', 'Hospitals', 'Requests', 'Appointments'],
    datasets: [{
      label: 'Count',
      data: [
        stats?.totalUsers || 0,
        stats?.totalDonors || 0,
        stats?.totalHospitals || 0,
        stats?.totalRequests || 0,
        stats?.totalAppointments || 0,
      ],
      backgroundColor: [
        '#C0392B', '#2980b9', '#8e44ad',
        '#e67e22', '#27ae60'
      ],
      borderRadius: 8,
    }],
  }

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
    },
  }

  const barOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1 } },
    },
  }

  return (
    <div className="admin-dashboard">

      {/* Banner */}
      <div className="admin-banner">
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            🛡️ Admin Dashboard
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Platform overview and management controls
          </Text>
        </div>
        {pendingHospitals.length > 0 && (
          <Alert
            type="warning"
            message={`${pendingHospitals.length} hospital(s) pending verification`}
            showIcon
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff' }}
          />
        )}
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={12} sm={8} lg={4}>
          <Card className="admin-stat-card">
            <Statistic
              title="Total Users"
              value={stats?.totalUsers || 0}
              prefix={<TeamOutlined style={{ color: '#C0392B' }} />}
              valueStyle={{ color: '#C0392B' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card className="admin-stat-card">
            <Statistic
              title="Donors"
              value={stats?.totalDonors || 0}
              prefix={<HeartOutlined style={{ color: '#2980b9' }} />}
              valueStyle={{ color: '#2980b9' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card className="admin-stat-card">
            <Statistic
              title="Hospitals"
              value={stats?.totalHospitals || 0}
              prefix={<BankOutlined style={{ color: '#8e44ad' }} />}
              valueStyle={{ color: '#8e44ad' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card className="admin-stat-card">
            <Statistic
              title="Requests"
              value={stats?.totalRequests || 0}
              prefix={<FileTextOutlined style={{ color: '#e67e22' }} />}
              valueStyle={{ color: '#e67e22' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card className="admin-stat-card">
            <Statistic
              title="Fulfilled"
              value={stats?.fulfilledRequests || 0}
              prefix={<CheckCircleOutlined style={{ color: '#27ae60' }} />}
              valueStyle={{ color: '#27ae60' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} lg={4}>
          <Card className="admin-stat-card">
            <Statistic
              title="Appointments"
              value={stats?.totalAppointments || 0}
              prefix={<CalendarOutlined style={{ color: '#16a085' }} />}
              valueStyle={{ color: '#16a085' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>

        {/* Request Status Chart */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span>
                <FileTextOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                Request Status
              </span>
            }
            className="admin-card"
          >
            <div className="chart-container">
              <Doughnut data={requestChartData} options={chartOptions} />
            </div>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#e67e22' }} />
                <Text>Pending: {stats?.pendingRequests || 0}</Text>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#2980b9' }} />
                <Text>Matched: {stats?.matchedRequests || 0}</Text>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#27ae60' }} />
                <Text>Fulfilled: {stats?.fulfilledRequests || 0}</Text>
              </div>
              <div className="legend-item">
                <span className="legend-dot" style={{ background: '#e74c3c' }} />
                <Text>Expired: {stats?.expiredRequests || 0}</Text>
              </div>
            </div>
          </Card>
        </Col>

        {/* Platform Overview Chart */}
        <Col xs={24} lg={10}>
          <Card
            title={
              <span>
                <TeamOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                Platform Overview
              </span>
            }
            className="admin-card"
          >
            <Bar data={overviewChartData} options={barOptions} />
          </Card>
        </Col>

        {/* Hospital Stats */}
        <Col xs={24} lg={6}>
          <Card
            title={
              <span>
                <BankOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
                Hospital Stats
              </span>
            }
            className="admin-card"
          >
            <div className="hospital-stats">
              <div className="hospital-stat-item verified">
                <CheckCircleOutlined style={{ fontSize: 28, color: '#27ae60' }} />
                <div>
                  <Text type="secondary">Verified</Text>
                  <Title level={2} style={{ margin: 0, color: '#27ae60' }}>
                    {stats?.verifiedHospitals || 0}
                  </Title>
                </div>
              </div>
              <div className="hospital-stat-item pending">
                <ClockCircleOutlined style={{ fontSize: 28, color: '#e67e22' }} />
                <div>
                  <Text type="secondary">Pending</Text>
                  <Title level={2} style={{ margin: 0, color: '#e67e22' }}>
                    {stats?.pendingHospitals || 0}
                  </Title>
                </div>
              </div>
            </div>

            {pendingHospitals.length > 0 && (
              <Button
                type="primary"
                block
                style={{ marginTop: 16 }}
                icon={<WarningOutlined />}
                onClick={() => navigate('/admin/hospitals')}
              >
                Review Pending ({pendingHospitals.length})
              </Button>
            )}
          </Card>
        </Col>
      </Row>

      {/* Pending Hospitals */}
      {pendingHospitals.length > 0 && (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24}>
            <Card
              title={
                <span>
                  <WarningOutlined style={{ color: '#e67e22', marginRight: 8 }} />
                  Hospitals Awaiting Verification
                </span>
              }
              extra={
                <Button
                  type="link"
                  onClick={() => navigate('/admin/hospitals')}
                >
                  Manage All <ArrowRightOutlined />
                </Button>
              }
              className="admin-card"
            >
              <List
                dataSource={pendingHospitals.slice(0, 4)}
                renderItem={(hospital) => (
                  <List.Item
                    actions={[
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => navigate('/admin/hospitals')}
                      >
                        Review
                      </Button>
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <div className="hospital-avatar">
                          <BankOutlined style={{ color: '#fff' }} />
                        </div>
                      }
                      title={hospital.hospitalName}
                      description={
                        <span>
                          📍 {hospital.city} •{' '}
                          <Tag color="orange">Pending</Tag>
                        </span>
                      }
                    />
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        </Row>
      )}

      {/* Quick Actions */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card title="Quick Actions" className="admin-card">
            <Row gutter={[12, 12]}>
              <Col xs={12} sm={6}>
                <Button
                  block size="large"
                  icon={<TeamOutlined />}
                  onClick={() => navigate('/admin/users')}
                  style={{ height: 56 }}
                >
                  Manage Users
                </Button>
              </Col>
              <Col xs={12} sm={6}>
                <Button
                  block size="large" type="primary"
                  icon={<BankOutlined />}
                  onClick={() => navigate('/admin/hospitals')}
                  style={{ height: 56 }}
                >
                  Manage Hospitals
                </Button>
              </Col>
              <Col xs={12} sm={6}>
                <Button
                  block size="large"
                  icon={<FileTextOutlined />}
                  onClick={() => navigate('/admin/requests')}
                  style={{ height: 56 }}
                >
                  Blood Requests
                </Button>
              </Col>
              <Col xs={12} sm={6}>
                <Button
                  block size="large"
                  icon={<HeartOutlined />}
                  style={{ height: 56 }}
                >
                  View Donors
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default AdminDashboard