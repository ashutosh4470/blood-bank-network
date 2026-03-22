import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, message, Input, Row, Col, Tabs
} from 'antd'
import {
  BankOutlined, CheckCircleOutlined,
  CloseCircleOutlined, SearchOutlined,
  EyeOutlined
} from '@ant-design/icons'
import {
  getAllHospitalsAdmin,
  verifyHospital,
  rejectHospital
} from '../../api/adminApi'
import { formatDate } from '../../utils/helpers'
import './ManageHospitals.css'

const { Title, Text } = Typography
const { Search } = Input
const { TextArea } = Input

const ManageHospitals = () => {
  const [hospitals, setHospitals] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [rejectModal, setRejectModal] = useState(false)
  const [rejectId, setRejectId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [detailModal, setDetailModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    fetchHospitals()
  }, [])

  const fetchHospitals = async () => {
    try {
      setLoading(true)
      const res = await getAllHospitalsAdmin()
      setHospitals(res.data.data || [])
      setFiltered(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value) => {
    const lower = value.toLowerCase()
    const source = activeTab === 'pending'
      ? hospitals.filter(h => !h.verified)
      : hospitals
    setFiltered(source.filter(h =>
      h.hospitalName?.toLowerCase().includes(lower) ||
      h.city?.toLowerCase().includes(lower)
    ))
  }

  const handleTabChange = (key) => {
    setActiveTab(key)
    if (key === 'pending') {
      setFiltered(hospitals.filter(h => !h.verified))
    } else {
      setFiltered(hospitals)
    }
  }

  const handleVerify = async (id) => {
    try {
      setActionLoading(id)
      await verifyHospital(id)
      message.success('Hospital verified successfully! ✅')
      fetchHospitals()
    } catch (err) {
      message.error('Failed to verify')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      message.warning('Please enter a rejection reason')
      return
    }
    try {
      setActionLoading(rejectId)
      await rejectHospital(rejectId, { reason: rejectReason })
      message.success('Hospital rejected')
      setRejectModal(false)
      setRejectReason('')
      fetchHospitals()
    } catch (err) {
      message.error('Failed to reject')
    } finally {
      setActionLoading(null)
    }
  }

  const columns = [
    {
      title: 'Hospital',
      key: 'hospital',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="hospital-list-avatar">
            <BankOutlined style={{ color: '#fff' }} />
          </div>
          <div>
            <Text strong>{record.hospitalName}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              📍 {record.city} — {record.pincode}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Contact',
      dataIndex: 'contactNumber',
      key: 'contactNumber',
    },
    {
      title: 'Status',
      dataIndex: 'verified',
      key: 'verified',
      render: (v) => (
        <Tag
          color={v ? 'green' : 'orange'}
          style={{ fontWeight: 'bold' }}
        >
          {v ? '✅ Verified' : '⏳ Pending'}
        </Tag>
      ),
    },
    {
      title: 'Registered',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {formatDate(d)}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelected(record)
              setDetailModal(true)
            }}
          >
            View
          </Button>
          {!record.verified && (
            <>
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                loading={actionLoading === record.id}
                onClick={() => handleVerify(record.id)}
                style={{ background: '#27ae60', borderColor: '#27ae60' }}
              >
                Verify
              </Button>
              <Button
                danger
                size="small"
                icon={<CloseCircleOutlined />}
                onClick={() => {
                  setRejectId(record.id)
                  setRejectModal(true)
                }}
              >
                Reject
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  const pending = hospitals.filter(h => !h.verified)
  const verified = hospitals.filter(h => h.verified)

  const tabItems = [
    {
      key: 'all',
      label: `All (${hospitals.length})`,
      children: null,
    },
    {
      key: 'pending',
      label: (
        <span>
          Pending
          {pending.length > 0 && (
            <Tag color="orange" style={{ marginLeft: 6 }}>
              {pending.length}
            </Tag>
          )}
        </span>
      ),
      children: null,
    },
    {
      key: 'verified',
      label: `Verified (${verified.length})`,
      children: null,
    },
  ]

  return (
    <div className="manage-hospitals">

      {/* Banner */}
      <div className="hospitals-banner">
        <BankOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Manage Hospitals
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            Verify and manage hospital registrations
          </Text>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={8}>
          <Card className="hospitals-stat-card">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">Total</Text>
              <Title level={2} style={{ margin: 0, color: '#2c3e50' }}>
                {hospitals.length}
              </Title>
            </div>
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="hospitals-stat-card">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">Verified</Text>
              <Title level={2} style={{ margin: 0, color: '#27ae60' }}>
                {verified.length}
              </Title>
            </div>
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="hospitals-stat-card">
            <div style={{ textAlign: 'center' }}>
              <Text type="secondary">Pending</Text>
              <Title level={2} style={{ margin: 0, color: '#e67e22' }}>
                {pending.length}
              </Title>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card className="hospitals-card" style={{ marginTop: 16 }}>
        <div className="hospitals-toolbar">
          <Search
            placeholder="Search hospital or city..."
            allowClear
            onSearch={handleSearch}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ maxWidth: 320 }}
          />
        </div>

        <Tabs
          items={tabItems}
          activeKey={activeTab}
          onChange={handleTabChange}
        />

        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 8 }}
          size="middle"
        />
      </Card>

      {/* Detail Modal */}
      <Modal
        title={
          <span>
            <BankOutlined style={{ color: '#8e44ad', marginRight: 8 }} />
            Hospital Details
          </span>
        }
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={
          selected && !selected.verified ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                loading={actionLoading === selected?.id}
                onClick={() => {
                  handleVerify(selected.id)
                  setDetailModal(false)
                }}
                style={{ background: '#27ae60', borderColor: '#27ae60' }}
              >
                Verify Hospital
              </Button>
              <Button
                danger
                onClick={() => {
                  setRejectId(selected.id)
                  setDetailModal(false)
                  setRejectModal(true)
                }}
              >
                Reject
              </Button>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className="hospital-detail">
            <div className="hospital-detail-row">
              <Text type="secondary">Hospital Name</Text>
              <Text strong>{selected.hospitalName}</Text>
            </div>
            <div className="hospital-detail-row">
              <Text type="secondary">Address</Text>
              <Text>{selected.address}</Text>
            </div>
            <div className="hospital-detail-row">
              <Text type="secondary">City</Text>
              <Text>{selected.city}</Text>
            </div>
            <div className="hospital-detail-row">
              <Text type="secondary">Pincode</Text>
              <Text>{selected.pincode}</Text>
            </div>
            <div className="hospital-detail-row">
              <Text type="secondary">Contact</Text>
              <Text>{selected.contactNumber}</Text>
            </div>
            <div className="hospital-detail-row">
              <Text type="secondary">Status</Text>
              <Tag color={selected.verified ? 'green' : 'orange'}>
                {selected.verified ? '✅ Verified' : '⏳ Pending'}
              </Tag>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal
        title={
          <span>
            <CloseCircleOutlined style={{ color: '#C0392B', marginRight: 8 }} />
            Reject Hospital
          </span>
        }
        open={rejectModal}
        onOk={handleReject}
        onCancel={() => {
          setRejectModal(false)
          setRejectReason('')
        }}
        confirmLoading={!!actionLoading}
        okText="Reject"
        okButtonProps={{ danger: true }}
      >
        <Text>Please provide a reason for rejection:</Text>
        <TextArea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Incomplete documentation..."
          style={{ marginTop: 12 }}
        />
      </Modal>
    </div>
  )
}

export default ManageHospitals