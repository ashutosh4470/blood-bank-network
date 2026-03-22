import { useState, useEffect } from 'react'
import {
  Card, Form, Input, Button, Typography,
  message, Tag, Row, Col, Divider
} from 'antd'
import {
  MedicineBoxOutlined, EnvironmentOutlined,
  PhoneOutlined, SaveOutlined, EditOutlined
} from '@ant-design/icons'
import {
  getMyHospital,
  registerHospital,
  updateHospital
} from '../../api/hospitalApi'
import useAuthStore from '../../store/authStore'
import './HospitalProfile.css'

const { Title, Text } = Typography

const HospitalProfile = () => {
  const [form] = Form.useForm()
  const [hospital, setHospital] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [locating, setLocating] = useState(false)
  const { user } = useAuthStore()

  useEffect(() => {
    fetchHospital()
  }, [])

  const fetchHospital = async () => {
    try {
      setLoading(true)
      const res = await getMyHospital()
      setHospital(res.data.data)
      form.setFieldsValue(res.data.data)
    } catch (err) {
      if (err.response?.status === 404) {
        setHospital(null)
        setEditMode(true)
      }
    } finally {
      setLoading(false)
    }
  }

  const detectLocation = () => {
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        form.setFieldsValue({
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        })
        message.success('Location detected!')
        setLocating(false)
      },
      () => {
        message.error('Unable to detect location')
        setLocating(false)
      }
    )
  }

  const handleSubmit = async (values) => {
    try {
      setSaving(true)
      if (hospital) {
        await updateHospital(values)
        message.success('Hospital updated successfully!')
        setEditMode(false)
      } else {
        await registerHospital(values)
        message.success('Hospital registered! Awaiting admin verification. 🏥')
      }
      fetchHospital()
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="hospital-profile-loading">Loading...</div>

  return (
    <div className="hospital-profile">

      {/* Header */}
      <div className="hospital-profile-header">
        <div className="hospital-profile-header-left">
          <div className="hospital-profile-avatar">
            <MedicineBoxOutlined style={{ fontSize: 36, color: '#fff' }} />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, color: '#fff' }}>
              {hospital?.hospitalName || 'Register Hospital'}
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.8)' }}>
              {user?.email}
            </Text>
            {hospital && (
              <div style={{ marginTop: 8 }}>
                <Tag color={hospital.verified ? 'green' : 'orange'}>
                  {hospital.verified ? '✅ Verified' : '⏳ Pending Verification'}
                </Tag>
              </div>
            )}
          </div>
        </div>
        {hospital && !editMode && (
          <Button
            icon={<EditOutlined />}
            onClick={() => setEditMode(true)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: '#fff',
              border: 'none'
            }}
          >
            Edit
          </Button>
        )}
      </div>

      <Card className="hospital-profile-card">
        <Title level={4} style={{ marginBottom: 24 }}>
          {hospital ? 'Hospital Information' : '🏥 Register Your Hospital'}
        </Title>

        {!hospital && (
          <div className="hospital-info-banner">
            <MedicineBoxOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
            <Text>
              Register your hospital to manage blood inventory and receive donation requests.
              An admin will verify your registration.
            </Text>
          </div>
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          requiredMark={false}
          size="large"
          disabled={hospital && !editMode}
        >
          <Row gutter={[16, 0]}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="hospitalName"
                label="Hospital Name"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input
                  prefix={<MedicineBoxOutlined style={{ color: '#8e44ad' }} />}
                  placeholder="Enter hospital name"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="contactNumber"
                label="Contact Number"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input
                  prefix={<PhoneOutlined style={{ color: '#8e44ad' }} />}
                  placeholder="Enter contact number"
                />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                name="address"
                label="Address"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input
                  prefix={<EnvironmentOutlined style={{ color: '#8e44ad' }} />}
                  placeholder="Enter full address"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="city"
                label="City"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input
                  prefix={<EnvironmentOutlined style={{ color: '#8e44ad' }} />}
                  placeholder="Enter city"
                />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="pincode"
                label="Pincode"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="Enter pincode" />
              </Form.Item>
            </Col>
          </Row>

          <Divider>
            <Text type="secondary">📍 Location</Text>
          </Divider>

          <Row gutter={[16, 0]}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="latitude"
                label="Latitude"
                rules={[{ required: true, message: 'Required' }]}
              >
                <Input placeholder="e.g. 19.9975" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item
                name="longitude"
                label="Longitude"
                rules={[{ required: true, message: 'Required' }]}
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
                  Auto Detect
                </Button>
              </Form.Item>
            </Col>
          </Row>

          <div className="location-presets">
            <Text type="secondary" style={{ fontSize: 13 }}>
              📍 Quick fill:
            </Text>
            <Button size="small" type="link"
              onClick={() => form.setFieldsValue({
                latitude: '19.9975', longitude: '73.7898'
              })}>Nashik</Button>
            <Button size="small" type="link"
              onClick={() => form.setFieldsValue({
                latitude: '18.5204', longitude: '73.8567'
              })}>Pune</Button>
            <Button size="small" type="link"
              onClick={() => form.setFieldsValue({
                latitude: '19.0760', longitude: '72.8777'
              })}>Mumbai</Button>
          </div>

          {(editMode || !hospital) && (
            <div className="hospital-profile-actions">
              {hospital && (
                <Button
                  size="large"
                  onClick={() => {
                    form.setFieldsValue(hospital)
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
                style={{ background: '#8e44ad', borderColor: '#8e44ad' }}
              >
                {hospital ? 'Update Hospital' : 'Register Hospital'}
              </Button>
            </div>
          )}
        </Form>
      </Card>
    </div>
  )
}

export default HospitalProfile