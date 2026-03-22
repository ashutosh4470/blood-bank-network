import { Form, Input, Button, Card, Typography, Select, message, Divider, Steps } from 'antd'
import {
  MailOutlined, LockOutlined, UserOutlined,
  PhoneOutlined, HeartOutlined, TeamOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { registerUser } from '../../api/authApi'
import './Auth.css'

const { Title, Text } = Typography
const { Option } = Select

const Register = () => {
  const [form] = Form.useForm()
  const navigate = useNavigate()

  const handleRegister = async (values) => {
    try {
      await registerUser(values)
      message.success('Registration successful! Please login. 🎉')
      navigate('/login')
    } catch (err) {
      message.error(err.response?.data?.message || 'Registration failed. Please try again.')
    }
  }

  const roles = [
    { value: 'DONOR', label: '🩸 Donor — I want to donate blood', color: '#27ae60' },
    { value: 'RECIPIENT', label: '🆘 Recipient — I need blood', color: '#e74c3c' },
    { value: 'HOSPITAL_ADMIN', label: '🏥 Hospital Admin — I manage a hospital', color: '#8e44ad' },
    { value: 'SUPER_ADMIN', label: '🛡️ Super Admin — Platform administrator', color: '#2980b9' },
  ]

  return (
    <div className="auth-container">
      {/* Left Panel */}
      <div className="auth-left">
        <div className="auth-left-content">
          <HeartOutlined className="auth-logo-icon" />
          <Title level={1} className="auth-left-title">
            Join Us Today
          </Title>
          <Text className="auth-left-subtitle">
            Be part of a network that saves lives every day
          </Text>

          <div className="auth-features">
            <div className="auth-feature-item">
              <span className="feature-icon">🩸</span>
              <div>
                <Text strong style={{ color: '#fff', display: 'block' }}>
                  Donate Blood
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
                  Register as donor and save lives
                </Text>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="feature-icon">🆘</span>
              <div>
                <Text strong style={{ color: '#fff', display: 'block' }}>
                  Request Blood
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
                  Find donors near you instantly
                </Text>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="feature-icon">🏥</span>
              <div>
                <Text strong style={{ color: '#fff', display: 'block' }}>
                  Manage Hospital
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
                  Track inventory and appointments
                </Text>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="auth-right">
        <Card className="auth-card">
          <div className="auth-card-header">
            <HeartOutlined style={{ color: '#C0392B', fontSize: 32 }} />
            <Title level={2} style={{ margin: '12px 0 4px', color: '#2c3e50' }}>
              Create Account
            </Title>
            <Text type="secondary">Fill in your details to get started</Text>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleRegister}
            requiredMark={false}
            size="large"
          >
            <Form.Item
              name="name"
              label="Full Name"
              rules={[{ required: true, message: 'Please enter your name' }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#C0392B' }} />}
                placeholder="Enter your full name"
              />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email Address"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' },
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: '#C0392B' }} />}
                placeholder="Enter your email"
              />
            </Form.Item>

            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[
                { required: true, message: 'Please enter your phone' },
                { min: 10, message: 'Phone must be at least 10 digits' },
              ]}
            >
              <Input
                prefix={<PhoneOutlined style={{ color: '#C0392B' }} />}
                placeholder="Enter your phone number"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="Password"
              rules={[
                { required: true, message: 'Please enter your password' },
                { min: 6, message: 'Password must be at least 6 characters' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#C0392B' }} />}
                placeholder="Create a password"
              />
            </Form.Item>

            <Form.Item
              name="role"
              label="Register As"
              rules={[{ required: true, message: 'Please select your role' }]}
            >
              <Select placeholder="Select your role">
                {roles.map((role) => (
                  <Option key={role.value} value={role.value}>
                    {role.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item style={{ marginBottom: 12 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                style={{ height: 48, fontSize: 16, fontWeight: 'bold' }}
              >
                Create Account
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>
            <Text type="secondary">Already have an account?</Text>
          </Divider>

          <Button
            block
            size="large"
            onClick={() => navigate('/login')}
            style={{ height: 48 }}
          >
            Sign In
          </Button>
        </Card>
      </div>
    </div>
  )
}

export default Register