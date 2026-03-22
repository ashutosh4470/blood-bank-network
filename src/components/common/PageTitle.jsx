import { Typography } from 'antd'

const { Title, Text } = Typography

const PageTitle = ({ title, subtitle, extra }) => (
  <div style={{
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 24
  }}>
    <div>
      <Title level={3} style={{ margin: 0, color: '#2c3e50' }}>
        {title}
      </Title>
      {subtitle && (
        <Text type="secondary" style={{ fontSize: 14 }}>
          {subtitle}
        </Text>
      )}
    </div>
    {extra && <div>{extra}</div>}
  </div>
)

export default PageTitle