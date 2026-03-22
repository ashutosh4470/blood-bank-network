import { useState, useEffect } from 'react'
import {
    Card, Row, Col, Typography, Tag, Switch, Button,
    Avatar, Badge, List, Empty, Spin, message, Timeline
} from 'antd'
import {
    HeartOutlined, CalendarOutlined, TrophyOutlined,
    BellOutlined, CheckCircleOutlined, ClockCircleOutlined,
    FireOutlined, UserOutlined, ArrowRightOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getMyDonorProfile, updateAvailability } from '../../api/donorApi'
import { getMatchedRequestsForDonor, acceptRequest } from '../../api/requestApi'
import { getMyNotifications } from '../../api/notificationApi'
import useAuthStore from '../../store/authStore'
import { formatDate, formatDateTime, getBloodGroupColor } from '../../utils/helpers'
import './DonorDashboard.css'

const { Title, Text } = Typography

const DonorDashboard = () => {
    const [profile, setProfile] = useState(null)
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(true)
    const [availLoading, setAvailLoading] = useState(false)
    const [matchedRequests, setMatchedRequests] = useState([])
    const { user } = useAuthStore()
    const navigate = useNavigate()

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            setLoading(true)
            const [profileRes, notifRes] = await Promise.all([
                getMyDonorProfile(),
                getMyNotifications(),
                getMatchedRequestsForDonor(),
            ])
            setProfile(profileRes.data.data)
            setNotifications(notifRes.data.data?.slice(0, 5) || [])
        } catch (err) {
            if (err.response?.status === 404) {
                // Profile not created yet
                setProfile(null)
            }
        } finally {
            setLoading(false)
        }
    }

    const handleAvailabilityToggle = async (checked) => {
        try {
            setAvailLoading(true)
            const res = await updateAvailability({ available: checked })
            message.success(res.data.message)
            setProfile((prev) => ({ ...prev, available: checked }))
        } catch (err) {
            message.error(err.response?.data?.message || 'Failed to update availability')
        } finally {
            setAvailLoading(false)
        }
    }

    const getNextEligibleDate = () => {
        if (!profile?.lastDonatedAt) return 'Eligible Now'
        const next = new Date(profile.lastDonatedAt)
        next.setDate(next.getDate() + 56)
        const today = new Date()
        if (today >= next) return 'Eligible Now ✅'
        return formatDate(next)
    }

    const getBadgeIcon = (badge) => {
        const icons = {
            FIRST_DONATION: '🥇',
            REGULAR: '🏅',
            LIFE_SAVER: '💖',
            HERO: '🦸',
        }
        return icons[badge] || '🏆'
    }

    if (loading) {
        return (
            <div className="dashboard-loading">
                <Spin size="large" tip="Loading your dashboard..." />
            </div>
        )
    }

    if (!profile) {
        return (
            <div className="dashboard-no-profile">
                <Card className="no-profile-card">
                    <HeartOutlined style={{ fontSize: 64, color: '#C0392B' }} />
                    <Title level={3} style={{ marginTop: 16 }}>
                        Complete Your Donor Profile
                    </Title>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 24 }}>
                        Set up your profile to start saving lives!
                    </Text>
                    <Button
                        type="primary"
                        size="large"
                        onClick={() => navigate('/donor/profile')}
                    >
                        Create Profile
                    </Button>
                </Card>
            </div>
        )
    }

    return (
        <div className="donor-dashboard">

            {/* Welcome Banner */}
            <div className="welcome-banner">
                <div className="welcome-left">
                    <Avatar
                        size={64}
                        style={{ backgroundColor: '#C0392B', fontSize: 28 }}
                        icon={<UserOutlined />}
                    />
                    <div className="welcome-text">
                        <Title level={3} style={{ margin: 0, color: '#fff' }}>
                            Welcome back, {user?.name}! 👋
                        </Title>
                        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15 }}>
                            Thank you for being a lifesaver 🩸
                        </Text>
                    </div>
                </div>
                <div className="welcome-right">
                    <div
                        className="blood-group-badge"
                        style={{ background: getBloodGroupColor(profile.bloodGroup) }}
                    >
                        {profile.bloodGroup}
                    </div>
                    <Badge
                        status={profile.available ? 'success' : 'error'}
                        text={
                            <Text style={{ color: '#fff', fontSize: 14 }}>
                                {profile.available ? 'Available' : 'Unavailable'}
                            </Text>
                        }
                    />
                </div>
            </div>

            {/* Stats Cards */}
            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card stat-red">
                        <div className="stat-content">
                            <HeartOutlined className="stat-icon" />
                            <div>
                                <Text className="stat-label">Total Donations</Text>
                                <Title level={2} className="stat-value">
                                    {profile.totalDonations}
                                </Title>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card stat-blue">
                        <div className="stat-content">
                            <CalendarOutlined className="stat-icon" />
                            <div>
                                <Text className="stat-label">Last Donated</Text>
                                <Title level={4} className="stat-value">
                                    {profile.lastDonatedAt
                                        ? formatDate(profile.lastDonatedAt)
                                        : 'Never'}
                                </Title>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card stat-green">
                        <div className="stat-content">
                            <CheckCircleOutlined className="stat-icon" />
                            <div>
                                <Text className="stat-label">Next Eligible</Text>
                                <Title level={4} className="stat-value">
                                    {getNextEligibleDate()}
                                </Title>
                            </div>
                        </div>
                    </Card>
                </Col>

                <Col xs={24} sm={12} lg={6}>
                    <Card className="stat-card stat-purple">
                        <div className="stat-content">
                            <TrophyOutlined className="stat-icon" />
                            <div>
                                <Text className="stat-label">Badges Earned</Text>
                                <Title level={2} className="stat-value">
                                    {profile.badges?.length || 0}
                                </Title>
                            </div>
                        </div>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>

                {/* Availability Toggle */}
                <Col xs={24} lg={8}>
                    <Card
                        title={
                            <span>
                                <FireOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                                Availability Status
                            </span>
                        }
                        className="dashboard-card"
                    >
                        <div className="availability-section">
                            <div className="availability-info">
                                <Text strong style={{ fontSize: 16 }}>
                                    {profile.available
                                        ? '✅ You are Available'
                                        : '❌ You are Unavailable'}
                                </Text>
                                <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
                                    {profile.available
                                        ? 'Donors can be matched to blood requests'
                                        : 'You will not be matched to requests'}
                                </Text>
                            </div>
                            <Switch
                                checked={profile.available}
                                loading={availLoading}
                                onChange={handleAvailabilityToggle}
                                style={{
                                    backgroundColor: profile.available ? '#27ae60' : '#e74c3c'
                                }}
                                size="default"
                            />
                        </div>

                        <div className="cooldown-info">
                            <ClockCircleOutlined style={{ color: '#888', marginRight: 8 }} />
                            <Text type="secondary" style={{ fontSize: 13 }}>
                                Next eligible: {getNextEligibleDate()}
                            </Text>
                        </div>
                    </Card>

                    {/* Badges */}
                    <Card
                        title={
                            <span>
                                <TrophyOutlined style={{ color: '#f39c12', marginRight: 8 }} />
                                My Badges
                            </span>
                        }
                        className="dashboard-card"
                        style={{ marginTop: 16 }}
                    >
                        {profile.badges?.length > 0 ? (
                            <div className="badges-grid">
                                {profile.badges.map((badge) => (
                                    <div key={badge} className="badge-item">
                                        <span className="badge-icon">{getBadgeIcon(badge)}</span>
                                        <Text style={{ fontSize: 12 }}>
                                            {badge.replace('_', ' ')}
                                        </Text>
                                    </div>
                                ))}
                            </div>
                        )
                            : (
                                <Empty
                                    description="No badges yet — start donating!"
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                />
                            )}
                    </Card>
                </Col>

                {/* Recent Notifications */}
                <Col xs={24} lg={8}>
                    <Card
                        title={
                            <span>
                                <BellOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                                Recent Notifications
                            </span>
                        }
                        extra={
                            <Button type="link" size="small">
                                View All
                            </Button>
                        }
                        className="dashboard-card"
                    >
                        {notifications.length > 0 ? (
                            <List
                                dataSource={notifications}
                                renderItem={(item) => (
                                    <List.Item className="notif-item">
                                        <div className="notif-content">
                                            <Text style={{ fontSize: 13 }}>{item.message}</Text>
                                            <Text type="secondary" style={{ fontSize: 11, marginTop: 2, display: 'block' }}>
                                                {formatDateTime(item.createdAt)}
                                            </Text>
                                        </div>
                                        {!item.isRead && <Badge status="processing" />}
                                    </List.Item>
                                )}
                            />
                        ) : (
                            <Empty
                                description="No notifications yet"
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                            />
                        )}
                    </Card>
                </Col>

                {/* Recent Donation History */}
                <Col xs={24} lg={8}>
                    <Card
                        title={
                            <span>
                                <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                                Recent Donations
                            </span>
                        }
                        extra={
                            <Button
                                type="link"
                                size="small"
                                onClick={() => navigate('/donor/history')}
                            >
                                View All <ArrowRightOutlined />
                            </Button>
                        }
                        className="dashboard-card"
                    >
                        {profile.donationHistory?.length > 0 ? (
                            <Timeline
                                items={profile.donationHistory
                                    .slice(0, 4)
                                    .map((record) => ({
                                        color: '#C0392B',
                                        children: (
                                            <div className="timeline-item">
                                                <Text strong>{record.hospitalName}</Text>
                                                <br />
                                                <Tag color="red">{record.bloodGroup}</Tag>
                                                <Text type="secondary" style={{ fontSize: 12 }}>
                                                    {formatDate(record.donatedAt)}
                                                </Text>
                                            </div>
                                        ),
                                    }))}
                            />
                        ) : (
                            <Empty
                                description="No donations yet"
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                            />
                        )}
                    </Card>
                </Col>
            </Row>
            {/* Matched Blood Requests Preview */}
            {matchedRequests.length > 0 && (
                <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                    <Col xs={24}>
                        <Card
                            title={
                                <span>
                                    <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                                    Blood Requests Matched To You
                                    <Badge
                                        count={matchedRequests.length}
                                        style={{ background: '#C0392B', marginLeft: 8 }}
                                    />
                                </span>
                            }
                            extra={
                                <Button
                                    type="link"
                                    onClick={() => navigate('/donor/requests')}
                                >
                                    View All <ArrowRightOutlined />
                                </Button>
                            }
                            className="dashboard-card"
                        >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                {matchedRequests.map((req) => (
                                    <div key={req.id} className="matched-request-item">
                                        <div className="matched-request-left">
                                            <div
                                                className="matched-bg-badge"
                                                style={{ background: getBloodGroupColor(req.bloodGroup) }}
                                            >
                                                {req.bloodGroup}
                                            </div>
                                            <div>
                                                <Text strong>{req.hospitalName}</Text>
                                                <Text
                                                    type="secondary"
                                                    style={{ display: 'block', fontSize: 12 }}
                                                >
                                                    👤 {req.recipientName} • {req.unitsNeeded} unit(s)
                                                </Text>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <Tag
                                                color={
                                                    req.urgency === 'CRITICAL' ? 'red' :
                                                        req.urgency === 'MEDIUM' ? 'orange' : 'green'
                                                }
                                            >
                                                {req.urgency}
                                            </Tag>
                                            <Button
                                                type="primary"
                                                size="small"
                                                onClick={() => navigate('/donor/requests')}
                                                style={{ background: '#27ae60', borderColor: '#27ae60' }}
                                            >
                                                View & Accept
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </Col>
                </Row>
            )}

            {/* Quick Actions */}
            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col xs={24}>
                    <Card
                        title="Quick Actions"
                        className="dashboard-card"
                    >
                        <Row gutter={[12, 12]}>
                            <Col xs={12} sm={6}>
                                <Button
                                    block
                                    size="large"
                                    icon={<UserOutlined />}
                                    onClick={() => navigate('/donor/profile')}
                                    style={{ height: 56 }}
                                >
                                    My Profile
                                </Button>
                            </Col>
                            <Col xs={12} sm={6}>
                                <Button
                                    block
                                    size="large"
                                    type="primary"
                                    icon={<HeartOutlined />}
                                    onClick={() => navigate('/donor/history')}
                                    style={{ height: 56 }}
                                >
                                    Donation History
                                </Button>
                            </Col>
                            <Col xs={12} sm={6}>
                                <Button
                                    block
                                    size="large"
                                    icon={<CalendarOutlined />}
                                    onClick={() => navigate('/donor/appointments')}
                                    style={{ height: 56 }}
                                >
                                    Appointments
                                </Button>
                            </Col>
                            <Col xs={12} sm={6}>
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

export default DonorDashboard