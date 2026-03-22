import { useState, useEffect } from 'react'
import {
  Card, Table, Tag, Typography, Button,
  Modal, message, Input, Row, Col, Avatar
} from 'antd'
import {
  TeamOutlined, DeleteOutlined,
  SearchOutlined, UserOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons'
import { getAllUsers, deleteUser } from '../../api/adminApi'
import { formatDate } from '../../utils/helpers'
import './ManageUsers.css'

const { Title, Text } = Typography
const { Search } = Input

const roleColors = {
  DONOR: 'blue',
  RECIPIENT: 'red',
  HOSPITAL_ADMIN: 'purple',
  SUPER_ADMIN: 'gold',
}

const ManageUsers = () => {
  const [users, setUsers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteLoading, setDeleteLoading] = useState(null)
  const [modal, contextHolder] = Modal.useModal()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const res = await getAllUsers()
      setUsers(res.data.data || [])
      setFiltered(res.data.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value) => {
    const lower = value.toLowerCase()
    setFiltered(users.filter(u =>
      u.name?.toLowerCase().includes(lower) ||
      u.email?.toLowerCase().includes(lower) ||
      u.role?.toLowerCase().includes(lower)
    ))
  }

  const handleDelete = (userId, userName) => {
    modal.confirm({
      title: 'Delete User',
      icon: <ExclamationCircleOutlined style={{ color: '#C0392B' }} />,
      content: `Are you sure you want to delete "${userName}"? This action cannot be undone.`,
      okText: 'Yes, Delete',
      okButtonProps: { danger: true },
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          setDeleteLoading(userId)
          await deleteUser(userId)
          message.success('User deleted successfully')
          fetchUsers()
        } catch (err) {
          message.error('Failed to delete user')
        } finally {
          setDeleteLoading(null)
        }
      },
    })
  }

  const columns = [
    {
      title: 'User',
      key: 'user',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar
            style={{ background: '#C0392B' }}
            icon={<UserOutlined />}
          />
          <div>
            <Text strong>{record.name}</Text>
            <br />
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.email}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (p) => <Text>{p || '—'}</Text>,
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag
          color={roleColors[role] || 'default'}
          style={{ fontWeight: 'bold' }}
        >
          {role}
        </Tag>
      ),
      filters: [
        { text: 'Donor', value: 'DONOR' },
        { text: 'Recipient', value: 'RECIPIENT' },
        { text: 'Hospital Admin', value: 'HOSPITAL_ADMIN' },
        { text: 'Super Admin', value: 'SUPER_ADMIN' },
      ],
      onFilter: (value, record) => record.role === value,
    },
    {
      title: 'Verified',
      dataIndex: 'verified',
      key: 'verified',
      render: (v) => (
        <Tag color={v ? 'green' : 'orange'}>
          {v ? '✅ Yes' : '⏳ No'}
        </Tag>
      ),
    },
    {
      title: 'Joined',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {formatDate(d)}
        </Text>
      ),
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          danger
          size="small"
          icon={<DeleteOutlined />}
          loading={deleteLoading === record.id}
          onClick={() => handleDelete(record.id, record.name)}
        >
          Delete
        </Button>
      ),
    },
  ]

  return (
    <div className="manage-users">
      {contextHolder}

      {/* Banner */}
      <div className="users-banner">
        <TeamOutlined style={{ fontSize: 40, color: '#fff' }} />
        <div>
          <Title level={3} style={{ margin: 0, color: '#fff' }}>
            Manage Users
          </Title>
          <Text style={{ color: 'rgba(255,255,255,0.85)' }}>
            View and manage all registered users on the platform
          </Text>
        </div>
      </div>

      {/* Stats Row */}
      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        {['DONOR', 'RECIPIENT', 'HOSPITAL_ADMIN', 'SUPER_ADMIN'].map((role) => (
          <Col xs={12} sm={6} key={role}>
            <Card className="users-stat-card">
              <div className="users-stat-content">
                <Tag color={roleColors[role]} style={{ fontSize: 12 }}>
                  {role.replace('_', ' ')}
                </Tag>
                <Title level={3} style={{ margin: '8px 0 0' }}>
                  {users.filter(u => u.role === role).length}
                </Title>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Search + Table */}
      <Card className="users-card" style={{ marginTop: 16 }}>
        <div className="users-toolbar">
          <Search
            placeholder="Search by name, email or role..."
            allowClear
            onSearch={handleSearch}
            onChange={(e) => handleSearch(e.target.value)}
            style={{ maxWidth: 360 }}
            prefix={<SearchOutlined />}
          />
          <Text type="secondary">
            Total: {filtered.length} user(s)
          </Text>
        </div>

        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
          size="middle"
        />
      </Card>
    </div>
  )
}

export default ManageUsers