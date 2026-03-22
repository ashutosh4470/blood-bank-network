import { useState } from 'react'
import { Form, Input, Button, Card, Typography, message, Divider } from 'antd'
import { MailOutlined, LockOutlined, HeartOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { loginUser } from '../../api/authApi'
import useAuthStore from '../../store/authStore'
import { ROLE_REDIRECTS } from '../../utils/constants'
import './Auth.css'

const { Title, Text } = Typography

const Login = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuthStore()

  const handleLogin = async (values) => {
    try {
      setLoading(true)
      const res = await loginUser(values)
      const { token, ...userData } = res.data.data
      login(userData, token)
      message.success(`Welcome back, ${userData.name}! 🩸`)
      navigate(ROLE_REDIRECTS[userData.role])
    } catch (err) {
      message.error(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-left">
        <div className="auth-left-content">
          <HeartOutlined className="auth-logo-icon" />
          <Title level={1} className="auth-left-title">
            Blood Bank Network
          </Title>
          <Text className="auth-left-subtitle">
            Connecting donors, hospitals and recipients — saving lives together
          </Text>
          <div className="auth-stats">
            <div className="auth-stat-item">
              <span className="auth-stat-number">500+</span>
              <span className="auth-stat-label">Donors</span>
            </div>
            <div className="auth-stat-item">
              <span className="auth-stat-number">50+</span>
              <span className="auth-stat-label">Hospitals</span>
            </div>
            <div className="auth-stat-item">
              <span className="auth-stat-number">1000+</span>
              <span className="auth-stat-label">Lives Saved</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <Card className="auth-card">
          <div className="auth-card-header">
            <HeartOutlined style={{ color: '#C0392B', fontSize: 32 }} />
            <Title level={2} style={{ margin: '12px 0 4px', color: '#2c3e50' }}>
              Welcome Back
            </Title>
            <Text type="secondary">Sign in to your account</Text>
          </div>

          <Form
            form={form}
            layout="vertical"
            onFinish={handleLogin}
            requiredMark={false}
            size="large"
          >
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
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Please enter your password' }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#C0392B' }} />}
                placeholder="Enter your password"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 12 }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                loading={loading}
                size="large"
                style={{ height: 48, fontSize: 16, fontWeight: 'bold' }}
              >
                Sign In
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>
            <Text type="secondary">Don't have an account?</Text>
          </Divider>

          <Button
            block
            size="large"
            onClick={() => navigate('/register')}
            style={{ height: 48 }}
          >
            Create Account
          </Button>

          <div className="auth-test-creds">
            <Text type="secondary" style={{ fontSize: 12 }}>
              🧪 Click to fill credentials
            </Text>
            <div className="auth-cred-grid">
              <div className="auth-cred-item"
                onClick={() => form.setFieldsValue({
                  email: 'rahul@gmail.com', password: 'rahul123'
                })}>
                <span className="cred-role donor">DONOR</span>
                <span className="cred-email">rahul@gmail.com</span>
              </div>
              <div className="auth-cred-item"
                onClick={() => form.setFieldsValue({
                  email: 'priya@gmail.com', password: 'priya123'
                })}>
                <span className="cred-role recipient">RECIPIENT</span>
                <span className="cred-email">priya@gmail.com</span>
              </div>
              <div className="auth-cred-item"
                onClick={() => form.setFieldsValue({
                  email: 'amit@hospital.com', password: 'amit123'
                })}>
                <span className="cred-role hospital">HOSPITAL</span>
                <span className="cred-email">amit@hospital.com</span>
              </div>
              <div className="auth-cred-item"
                onClick={() => form.setFieldsValue({
                  email: 'admin@bloodbank.com', password: 'admin123'
                })}>
                <span className="cred-role admin">ADMIN</span>
                <span className="cred-email">admin@bloodbank.com</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default Login