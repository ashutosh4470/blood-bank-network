import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Empty,
  Statistic, Row, Col, Timeline, Badge
} from 'antd'
import {
  HeartOutlined, TrophyOutlined,
  CalendarOutlined, MedicineBoxOutlined
} from '@ant-design/icons'
import { getDonationHistory } from '../../api/donorApi'
import { formatDate, getBloodGroupColor } from '../../utils/helpers'
import './DonationHistory.css'

const { Title, Text } = Typography

const getBadgeIcon = (badge) => {
  const icons = {
    FIRST_DONATION: '🥇',
    REGULAR: '🏅',
    LIFE_SAVER: '💖',
    HERO: '🦸',
  }
  return icons[badge] || '🏆'
}

const getBadgeDesc = (badge) => {
  const descs = {
    FIRST_DONATION: 'First Donation',
    REGULAR: 'Regular Donor (5+)',
    LIFE_SAVER: 'Life Saver (10+)',
    HERO: 'Hero Donor (20+)',
  }
  return descs[badge] || badge
}

const DonationHistory = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      setLoading(true)
      const res = await getDonationHistory()
      setProfile(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const columns = [
    {
      title: '#',
      key: 'index',
      width: 60,
      render: (_, __, index) => (
        <Text strong style={{ color: '#C0392B' }}>
          {index + 1}
        </Text>
      ),
    },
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
        <Tag
          style={{
            background: getBloodGroupColor(bg),
            color: '#fff',
            fontWeight: 'bold',
            fontSize: 14,
            padding: '2px 12px',
            border: 'none',
          }}
        >
          {bg}
        </Tag>
      ),
    },
    {
      title: 'Units',
      dataIndex: 'units',
      key: 'units',
      render: (units) => (
        <Tag color="blue">{units} unit{units > 1 ? 's' : ''}</Tag>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'donatedAt',
      key: 'donatedAt',
      render: (date) => (
        <div>
          <CalendarOutlined style={{ color: '#888', marginRight: 6 }} />
          <Text>{formatDate(date)}</Text>
        </div>
      ),
    },
  ]

  return (
    <div className="donation-history">

      {/* Header Banner */}
      <div className="history-banner">
        <HeartOutlined className="history-banner-icon" />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Donation History
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Every drop counts — thank you for saving lives! 🩸
          </Text>
        </div>
      </div>

      {/* Stats Row */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} sm={8}>
          <Card className="history-stat-card">
            <Statistic
              title="Total Donations"
              value={profile?.totalDonations || 0}
              prefix={<HeartOutlined style={{ color: '#C0392B' }} />}
              valueStyle={{ color: '#C0392B', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="history-stat-card">
            <Statistic
              title="Badges Earned"
              value={profile?.badges?.length || 0}
              prefix={<TrophyOutlined style={{ color: '#f39c12' }} />}
              valueStyle={{ color: '#f39c12', fontWeight: 'bold' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="history-stat-card">
            <Statistic
              title="Last Donated"
              value={profile?.lastDonatedAt
                ? formatDate(profile.lastDonatedAt)
                : 'Never'}
              prefix={<CalendarOutlined style={{ color: '#27ae60' }} />}
              valueStyle={{ color: '#27ae60', fontSize: 18 }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>

        {/* Donation Table */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <span>
                <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
                All Donations
              </span>
            }
            className="history-card"
          >
            {profile?.donationHistory?.length > 0 ? (
              <Table
                columns={columns}
                dataSource={profile.donationHistory}
                rowKey={(_, index) => index}
                pagination={{ pageSize: 8 }}
                size="middle"
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div>
                    <Text type="secondary">No donations yet</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      Start donating to see your history here!
                    </Text>
                  </div>
                }
              />
            )}
          </Card>
        </Col>

        {/* Badges + Timeline */}
        <Col xs={24} lg={8}>

          {/* Badges */}
          <Card
            title={
              <span>
                <TrophyOutlined style={{ color: '#f39c12', marginRight: 8 }} />
                My Badges
              </span>
            }
            className="history-card"
          >
            {profile?.badges?.length > 0 ? (
              <div className="badges-list">
                {profile.badges.map((badge) => (
                  <div key={badge} className="badge-row">
                    <span className="badge-emoji">
                      {getBadgeIcon(badge)}
                    </span>
                    <div>
                      <Text strong>{getBadgeDesc(badge)}</Text>
                      <br />
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Achievement unlocked! 🎉
                      </Text>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="badges-progress">
                <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
                  Earn badges by donating blood!
                </Text>
                <div className="badge-milestone">
                  <span>🥇</span>
                  <div>
                    <Text strong>First Donation</Text>
                    <Badge
                      count="1 donation"
                      style={{ background: '#C0392B', marginLeft: 8 }}
                    />
                  </div>
                </div>
                <div className="badge-milestone">
                  <span>🏅</span>
                  <div>
                    <Text strong>Regular Donor</Text>
                    <Badge
                      count="5 donations"
                      style={{ background: '#e67e22', marginLeft: 8 }}
                    />
                  </div>
                </div>
                <div className="badge-milestone">
                  <span>💖</span>
                  <div>
                    <Text strong>Life Saver</Text>
                    <Badge
                      count="10 donations"
                      style={{ background: '#8e44ad', marginLeft: 8 }}
                    />
                  </div>
                </div>
                <div className="badge-milestone">
                  <span>🦸</span>
                  <div>
                    <Text strong>Hero</Text>
                    <Badge
                      count="20 donations"
                      style={{ background: '#27ae60', marginLeft: 8 }}
                    />
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Timeline */}
          {profile?.donationHistory?.length > 0 && (
            <Card
              title="Recent Timeline"
              className="history-card"
              style={{ marginTop: 16 }}
            >
              <Timeline
                items={profile.donationHistory
                  .slice(0, 5)
                  .map((record, index) => ({
                    color: index === 0 ? '#C0392B' : '#888',
                    children: (
                      <div>
                        <Text strong>{record.hospitalName}</Text>
                        <br />
                        <Tag
                          style={{
                            background: getBloodGroupColor(record.bloodGroup),
                            color: '#fff',
                            border: 'none',
                            fontSize: 12,
                          }}
                        >
                          {record.bloodGroup}
                        </Tag>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {formatDate(record.donatedAt)}
                        </Text>
                      </div>
                    ),
                  }))}
              />
            </Card>
          )}
        </Col>
      </Row>
    </div>
  )
}

export default DonationHistory