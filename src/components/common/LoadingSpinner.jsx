import { Spin } from 'antd'

const LoadingSpinner = ({ tip = 'Loading...' }) => (
  <div style={{
    display: 'flex', justifyContent: 'center',
    alignItems: 'center', minHeight: '300px'
  }}>
    <Spin size="large" tip={tip} />
  </div>
)

export default LoadingSpinner