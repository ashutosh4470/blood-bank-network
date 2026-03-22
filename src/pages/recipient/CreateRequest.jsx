import { useState, useEffect } from 'react'
import {
  Card, Form, Select, InputNumber, Button,
  Typography, message, Steps, Alert, Tag, Row, Col
} from 'antd'
import {
  HeartOutlined, EnvironmentOutlined,
  MedicineBoxOutlined, ExclamationCircleOutlined
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { createBloodRequest } from '../../api/requestApi'
import { getAllPublicHospitals } from '../../api/hospitalApi'
import { BLOOD_GROUPS, URGENCY_LEVELS } from '../../utils/constants'
import { getBloodGroupColor } from '../../utils/helpers'
import './CreateRequest.css'

const { Title, Text } = Typography
const { Option } = Select

const CreateRequest = () => {
  const [form] = Form.useForm()
  const [hospitals, setHospitals] = useState([])
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchHospitals()
  }, [])

  const fetchHospitals = async () => {
    try {
      const res = await getAllPublicHospitals()
      setHospitals(res.data.data || [])
    } catch (err) {
      console.error(err)
    }
  }

  const detectLocation = () => {
    setLocating(true)
    if (!navigator.geolocation) {
      message.error('Geolocation not supported')
      setLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setFieldsValue({
          latitude: parseFloat(position.coords.latitude.toFixed(6)),
          longitude: parseFloat(position.coords.longitude.toFixed(6)),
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
      setLoading(true)
      const res = await createBloodRequest(values)
      setResult(res.data.data)
      setSubmitted(true)
      message.success('Blood request created successfully! 🩸')
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to create request')
    } finally {
      setLoading(false)
    }
  }

  // Success screen
  if (submitted && result) {
    return (
      <div className="create-request">
        <Card className="success-card">
          <div className="success-content">
            <div className="success-icon">🩸</div>
            <Title level={2} style={{ color: '#27ae60' }}>
              Request Created!
            </Title>
            <Text type="secondary" style={{ fontSize: 16 }}>
              Your blood request has been submitted successfully
            </Text>

            <div className="success-details">
              <div className="success-detail-item">
                <Text type="secondary">Blood Group</Text>
                <Tag
                  style={{
                    background: getBloodGroupColor(result.bloodGroup),
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: 16,
                    padding: '4px 16px',
                    border: 'none',
                  }}
                >
                  {result.bloodGroup}
                </Tag>
              </div>
              <div className="success-detail-item">
                <Text type="secondary">Status</Text>
                <Tag color={result.status === 'MATCHED' ? 'green' : 'orange'}>
                  {result.status}
                </Tag>
              </div>
              <div className="success-detail-item">
                <Text type="secondary">Donors Matched</Text>
                <Tag color="blue">
                  {result.matchedDonors?.length || 0} donor(s)
                </Tag>
              </div>
              <div className="success-detail-item">
                <Text type="secondary">Hospital</Text>
                <Text strong>{result.hospitalName}</Text>
              </div>
            </div>

            {result.matchedDonors?.length > 0 ? (
              <Alert
                type="success"
                message={`✅ ${result.matchedDonors.length} nearby donor(s) have been notified!`}
                description="They will accept your request shortly. You will receive a notification."
                showIcon
                style={{ marginTop: 16, textAlign: 'left' }}
              />
            ) : (
              <Alert
                type="warning"
                message="No donors found nearby"
                description="We will keep searching for available donors. You will be notified when matched."
                showIcon
                style={{ marginTop: 16, textAlign: 'left' }}
              />
            )}

            <div className="success-actions">
              <Button
                type="primary"
                size="large"
                onClick={() => navigate('/recipient/requests')}
              >
                View My Requests
              </Button>
              <Button
                size="large"
                onClick={() => {
                  setSubmitted(false)
                  setResult(null)
                  form.resetFields()
                }}
              >
                Create Another
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="create-request">

      {/* Header */}
      <div className="create-request-banner">
        <HeartOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Request Blood
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Fill in the details and we'll find donors near you instantly
          </Text>
        </div>
      </div>

      <Card className="create-request-card">
        <Alert
          type="info"
          message="How it works"
          description="After submitting, our system will automatically find nearby available donors matching your blood group and notify them instantly."
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          requiredMark={false}
          size="large"
        >
          <Row gutter={[16, 0]}>

            {/* Blood Group */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="bloodGroup"
                label="Required Blood Group"
                rules={[{ required: true, message: 'Please select blood group' }]}
              >
                <Select placeholder="Select blood group">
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

            {/* Units */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="unitsNeeded"
                label="Units Needed"
                rules={[{ required: true, message: 'Please enter units needed' }]}
              >
                <InputNumber
                  min={1}
                  max={10}
                  placeholder="Number of units"
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </Col>

            {/* Urgency */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="urgency"
                label="Urgency Level"
                rules={[{ required: true, message: 'Please select urgency' }]}
              >
                <Select placeholder="Select urgency level">
                  <Option value="LOW">
                    <Tag color="green">LOW</Tag> — Not immediate
                  </Option>
                  <Option value="MEDIUM">
                    <Tag color="orange">MEDIUM</Tag> — Needed soon
                  </Option>
                  <Option value="CRITICAL">
                    <Tag color="red">CRITICAL</Tag> — Emergency!
                  </Option>
                </Select>
              </Form.Item>
            </Col>

            {/* Hospital */}
            <Col xs={24} sm={12}>
              <Form.Item
                name="hospitalId"
                label="Select Hospital"
                rules={[{ required: true, message: 'Please select hospital' }]}
              >
                <Select
                  placeholder="Select hospital"
                  showSearch
                  filterOption={(input, option) =>
                    option?.children?.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {hospitals.map((h) => (
                    <Option key={h.id} value={h.id}>
                      <MedicineBoxOutlined style={{ marginRight: 6 }} />
                      {h.hospitalName} — {h.city}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            {/* Location */}
            <Col xs={24} sm={8}>
              <Form.Item
                name="latitude"
                label="Latitude"
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber
                  placeholder="e.g. 19.9975"
                  style={{ width: '100%' }}
                  step={0.0001}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={8}>
              <Form.Item
                name="longitude"
                label="Longitude"
                rules={[{ required: true, message: 'Required' }]}
              >
                <InputNumber
                  placeholder="e.g. 73.7898"
                  style={{ width: '100%' }}
                  step={0.0001}
                />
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

          {/* Quick Location Presets */}
          <div className="location-presets">
            <Text type="secondary" style={{ fontSize: 13 }}>
              📍 Quick fill:
            </Text>
            <Button size="small" type="link"
              onClick={() => form.setFieldsValue({
                latitude: 19.9975, longitude: 73.7898
              })}>
              Nashik
            </Button>
            <Button size="small" type="link"
              onClick={() => form.setFieldsValue({
                latitude: 18.5204, longitude: 73.8567
              })}>
              Pune
            </Button>
            <Button size="small" type="link"
              onClick={() => form.setFieldsValue({
                latitude: 19.0760, longitude: 72.8777
              })}>
              Mumbai
            </Button>
          </div>

          <div className="create-request-actions">
            <Button
              size="large"
              onClick={() => navigate('/recipient/dashboard')}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              icon={<HeartOutlined />}
              style={{ minWidth: 160 }}
            >
              Submit Request
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  )
}

export default CreateRequest