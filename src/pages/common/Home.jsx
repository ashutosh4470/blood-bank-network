import { Button, Typography } from 'antd'
import { HeartOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'

const { Title, Text } = Typography

const Home = () => {
  const navigate = useNavigate()
  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', background: '#fff5f5'
    }}>
      <HeartOutlined style={{ fontSize: 64, color: '#C0392B' }} />
      <Title style={{ color: '#C0392B', marginTop: 16 }}>
        Blood Bank Network
      </Title>
      <Text style={{ fontSize: 18, color: '#666', marginBottom: 32 }}>
        Connecting donors, hospitals and recipients — saving lives together
      </Text>
      <div style={{ display: 'flex', gap: 16 }}>
        <Button type="primary" size="large" onClick={() => navigate('/login')}>
          Login
        </Button>
        <Button size="large" onClick={() => navigate('/register')}>
          Register
        </Button>
      </div>
    </div>
  )
}

export default Home