import { useState, useEffect } from 'react'
import {
  Card, Form, Input, InputNumber, Select,
  Button, Typography, message, Tag, Row, Col, Divider
} from 'antd'
import {
  UserOutlined, HeartOutlined, EnvironmentOutlined,
  SaveOutlined, EditOutlined
} from '@ant-design/icons'
import {
  getMyDonorProfile,
  createDonorProfile,
  updateDonorProfile
} from '../../api/donorApi'
import { BLOOD_GROUPS } from '../../utils/constants'
import { getBloodGroupColor } from '../../utils/helpers'
import useAuthStore from '../../store/authStore'
import './DonorProfile.css'

const { Title, Text } = Typography
const { Option } = Select

const DonorProfile = () => {
  const [form] = Form.useForm()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [locating, setLocating] = useState(false)
  const { user } = useAuthStore()

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const res = await getMyDonorProfile()
      setProfile(res.data.data)
      form.setFieldsValue(res.data.data)
    } catch (err) {
      if (err.response?.status === 404) {
        setProfile(null)
        setEditMode(true)
      }
    } finally {
      setLoading(false)
    }
  }

  // Auto detect location
  const detectLocation = () => {
    setLocating(true)
    if (!navigator.geolocation) {
      message.error('Geolocation not supported by your browser')
      setLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setFieldsValue({
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6),
        })
        message.success('Location detected successfully!')
        setLocating(false)
      },
      () => {
        message.error('Unable to detect location. Please enter manually.')
        setLocating(false)
      }
    )
  }

  const handleSubmit = async (values) => {
    try {
      setSaving(true)
      if (profile) {
        await updateDonorProfile(values)
        message.success('Profile updated successfully!')
        setEditMode(false)
      } else {
        await createDonorProfile(values)
        message.success('Profile created successfully! 🎉')
      }
      fetchProfile()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="profile-loading">Loading...</div>

  return (
    <div className="donor-profile">

      {/* Header */}
      <div className="profile-header">
        <div className="profile-header-left">
          <div className="profile-avatar">
            <UserOutlined style={{ fontSize: 36, color: '#fff' }} />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, color: '#fff' }}>
              {user?.name}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
              {user?.email}
            </Text>
            {profile && (
              <div style={{ marginTop: 8 }}>
                <Tag
                  color={getBloodGroupColor(profile.bloodGroup)}
                  style={{ fontSize: 16, padding: '4px 12px', fontWeight: 'bold' }}
                >
                  {profile.bloodGroup}
                </Tag>
                <Tag color={profile.available ? 'green' : 'red'}>
                  {profile.available ? '✅ Available' : '❌ Unavailable'}
                </Tag>
              </div>
            )}
          </div>
        </div>
        {profile && !editMode && (
          <Button
            icon={<EditOutlined />}
            onClick={() => setEditMode(true)}
            style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none' }}
          >
            Edit Profile
          </Button>
        )}
      </div>

      {/* Profile Form */}
      <Card className="profile-card">
        <Title level={4} style={{ marginBottom: 24 }}>
          {profile ? 'Donor Information' : '🩸 Create Your Donor Profile'}
        </Title>

        {!profile && (
          <div className="profile-info-banner">
            <HeartOutlined style={{ color: '#C0392B', marginRight: 8 }} />
            <Text>
              Complete your profile to start receiving blood donation requests near you!
            </Text>
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          requiredMark={false}
          size="large"
          disabled={profile && !editMode}
        >
          <Row gutter={[16, 0]}>
            {/* Blood Group */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="bloodGroup"
                label="Blood Group"
                rules={[{ required: true, message: 'Please select blood group' }]}
              >
                <Select placeholder="Select your blood group">
                  {BLOOD_GROUPS.map((bg) => (
                    <Option key={bg} value={bg}>
                      <span style={{
                        color: getBloodGroupColor(bg),
                        fontWeight: 'bold'
                      }}>
                        {bg}
                      </span>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Age */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="age"
                label="Age"
                rules={[
                  { required: true, message: 'Please enter your age' },
                  { type: 'number', min: 18, max: 65, message: 'Age must be between 18 and 65' }
                ]}
              >
                <InputNumber
                  placeholder="Enter your age"
                  min={18}
                  max={65}
                  style={{ width: '100%' }}
                  prefix={<UserOutlined />}
                />
              </Form.Item>
            </Col>

            {/* City */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="city"
                label="City"
                rules={[{ required: true, message: 'Please enter your city' }]}
              >
                <Input
                  prefix={<EnvironmentOutlined style={{ color: '#C0392B' }} />}
                  placeholder="Enter your city"
                />
              </Form.Item>
            </Col>

            {/* Pincode */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="pincode"
                label="Pincode"
                rules={[{ required: true, message: 'Please enter pincode' }]}
              >
                <Input
                  prefix={<EnvironmentOutlined style={{ color: '#C0392B' }} />}
                  placeholder="Enter your pincode"
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>
            <Text type="secondary">📍 Location (for donor matching)</Text>
          </Divider>

          <Row gutter={[16, 0]}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="latitude"
                label="Latitude"
                rules={[{ required: true, message: 'Latitude required' }]}
              >
                <Input placeholder="e.g. 19.9975" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={8}>
              <Form.Item
                name="longitude"
                label="Longitude"
                rules={[{ required: true, message: 'Longitude required' }]}
              >
                <Input placeholder="e.g. 73.7898" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={8}>
              <Form.Item label=" ">
                <Button
                  block
                  icon={<EnvironmentOutlined />}
                  onClick={detectLocation}
                  loading={locating}
                  style={{ height: 48 }}
                >
                  {locating ? 'Detecting...' : 'Auto Detect'}
                </Button>
              </Form.Item>
            </Col>
          </Row>

          {/* Nashik preset */}
          <div className="location-presets">
            <Text type="secondary" style={{ fontSize: 13 }}>
              📍 Quick fill:
            </Text>
            <Button
              size="small"
              type="link"
              onClick={() => form.setFieldsValue({
                latitude: '19.9975', longitude: '73.7898'
              })}
            >
              Nashik
            </Button>
            <Button
              size="small"
              type="link"
              onClick={() => form.setFieldsValue({
                latitude: '18.5204', longitude: '73.8567'
              })}
            >
              Pune
            </Button>
            <Button
              size="small"
              type="link"
              onClick={() => form.setFieldsValue({
                latitude: '19.0760', longitude: '72.8777'
              })}
            >
              Mumbai
            </Button>
          </div>

          {/* Action Buttons */}
          {(editMode || !profile) && (
            <div className="profile-actions">
              {profile && (
                <Button
                  size="large"
                  onClick={() => {
                    form.setFieldsValue(profile)
                    setEditMode(false)
                  }}
                  style={{ marginRight: 12 }}
                >
                  Cancel
                </Button>
              )}
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={saving}
                icon={<SaveOutlined />}
              >
                {profile ? 'Update Profile' : 'Create Profile'}
              </Button>
            </div>
          )}
        </Form>
      </Card>
    </div>
  )
}

export default DonorProfile