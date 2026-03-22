import { useState, useEffect } from 'react'
import {
  Card, Form, InputNumber, Button, Typography,
  message, Row, Col, Tag, Progress, Alert, Table
} from 'antd'
import {
  DatabaseOutlined, SaveOutlined, WarningOutlined
} from '@ant-design/icons'
import { getInventory, updateInventory } from '../../api/hospitalApi'
import './BloodInventory.css'

const { Title, Text } = Typography

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

const BloodInventory = () => {
  const [form] = Form.useForm()
  const [inventory, setInventory] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchInventory()
  }, [])

  const fetchInventory = async () => {
    try {
      setLoading(true)
      const res = await getInventory()
      setInventory(res.data.data || {})
      form.setFieldsValue(res.data.data || {})
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (values) => {
    try {
      setSaving(true)
      await updateInventory({ bloodInventory: values })
      message.success('Inventory updated successfully! 🩸')
      fetchInventory()
    } catch (err) {
      message.error('Failed to update inventory')
    } finally {
      setSaving(false)
    }
  }

  const getColor = (units) => {
    if (units === 0) return '#e74c3c'
    if (units < 3) return '#e67e22'
    if (units < 6) return '#f39c12'
    return '#27ae60'
  }

  const getStatus = (units) => {
    if (units === 0) return { label: 'Empty', color: 'red' }
    if (units < 3) return { label: 'Critical', color: 'orange' }
    if (units < 6) return { label: 'Low', color: 'gold' }
    return { label: 'Good', color: 'green' }
  }

  const lowStockItems = Object.entries(inventory)
    .filter(([_, u]) => u < 3)

  return (
    <div className="blood-inventory">

      {/* Header */}
      <div className="inventory-header">
        <DatabaseOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Blood Inventory Management
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Update blood stock levels for all blood groups
          </Text>
        </div>
      </div>

      {/* Low Stock Warning */}
      {lowStockItems.length > 0 && (
        <Alert
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message={`⚠️ ${lowStockItems.length} blood group(s) need restocking!`}
          description={lowStockItems.map(([bg, u]) =>
            `${bg}: ${u} unit(s)`).join(' | ')}
          style={{ marginTop: 16, borderRadius: 10 }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>

        {/* Current Stock Visual */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <DatabaseOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
                Current Stock Overview
              </span>
            }
            className="inventory-card"
            loading={loading}
          >
            <div className="stock-overview">
              {BLOOD_GROUPS.map((bg) => {
                const units = inventory[bg] || 0
                const status = getStatus(units)
                return (
                  <div key={bg} className="stock-item">
                    <div
                      className="stock-bg-badge"
                      style={{ background: getColor(units) }}
                    >
                      {bg}
                    </div>
                    <div className="stock-progress-section">
                      <Progress
                        percent={Math.min((units / 20) * 100, 100)}
                        strokeColor={getColor(units)}
                        trailColor="#f0f0f0"
                        showInfo={false}
                      />
                    </div>
                    <div className="stock-info">
                      <Text strong style={{ color: getColor(units) }}>
                        {units}
                      </Text>
                      <Tag color={status.color} style={{ fontSize: 11 }}>
                        {status.label}
                      </Tag>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </Col>

        {/* Update Form */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <span>
                <SaveOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
                Update Inventory
              </span>
            }
            className="inventory-card"
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={handleSubmit}
              requiredMark={false}
            >
              <Row gutter={[12, 0]}>
                {BLOOD_GROUPS.map((bg) => (
                  <Col xs={12} key={bg}>
                    <Form.Item
                      name={bg}
                      label={
                        <span style={{ fontWeight: 'bold', color: getColor(inventory[bg] || 0) }}>
                          {bg}
                        </span>
                      }
                    >
                      <InputNumber
                        min={0}
                        max={999}
                        style={{ width: '100%' }}
                        placeholder="0"
                      />
                    </Form.Item>
                  </Col>
                ))}
              </Row>

              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={saving}
                icon={<SaveOutlined />}
                style={{
                  height: 48,
                  background: '#8e44ad',
                  borderColor: '#8e44ad',
                  marginTop: 8,
                }}
              >
                Update Inventory
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default BloodInventory