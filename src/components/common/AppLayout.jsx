import { useState, useEffect } from 'react'
import { Layout, Menu, Avatar, Badge, Dropdown, Typography, Button } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
    DashboardOutlined, UserOutlined, HeartOutlined,
    CalendarOutlined, BellOutlined, LogoutOutlined,
    MedicineBoxOutlined, DatabaseOutlined, FileTextOutlined,
    TeamOutlined, BankOutlined, SettingOutlined,
} from '@ant-design/icons'
import useAuthStore from '../../store/authStore'
import useNotificationStore from '../../store/notificationStore'
import { getUnreadCount } from '../../api/notificationApi'
import './AppLayout.css'

const { Header, Sider, Content } = Layout
const { Text } = Typography

const getMenuItems = (role) => {
    const menus = {
        DONOR: [
            { key: '/donor/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
            { key: '/donor/profile', icon: <UserOutlined />, label: 'My Profile' },
            { key: '/donor/requests', icon: <HeartOutlined />, label: 'Blood Requests' }, // ← Add
            { key: '/donor/history', icon: <HeartOutlined />, label: 'Donation History' },
            { key: '/donor/appointments', icon: <CalendarOutlined />, label: 'Appointments' },
        ],
        RECIPIENT: [
            { key: '/recipient/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
            { key: '/recipient/request', icon: <HeartOutlined />, label: 'Request Blood' },
            { key: '/recipient/requests', icon: <FileTextOutlined />, label: 'My Requests' },
        ],
        HOSPITAL_ADMIN: [
            { key: '/hospital/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
            { key: '/hospital/profile', icon: <BankOutlined />, label: 'Hospital Profile' },
            { key: '/hospital/inventory', icon: <DatabaseOutlined />, label: 'Blood Inventory' },
            { key: '/hospital/requests', icon: <FileTextOutlined />, label: 'Blood Requests' },
            { key: '/hospital/appointments', icon: <CalendarOutlined />, label: 'Appointments' },
        ],
        SUPER_ADMIN: [
            { key: '/admin/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
            { key: '/admin/users', icon: <TeamOutlined />, label: 'Manage Users' },
            { key: '/admin/hospitals', icon: <BankOutlined />, label: 'Manage Hospitals' },
            { key: '/admin/requests', icon: <FileTextOutlined />, label: 'Blood Requests' },
        ],
    }
    return menus[role] || []
}

const AppLayout = () => {
    const [collapsed, setCollapsed] = useState(false)
    const { user, logout } = useAuthStore()
    const { unreadCount, setUnreadCount } = useNotificationStore()
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        const fetchCount = async () => {
            try {
                const res = await getUnreadCount()
                setUnreadCount(res.data.data)
            } catch { }
        }
        fetchCount()
        const interval = setInterval(fetchCount, 30000)
        return () => clearInterval(interval)
    }, [])

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const dropdownItems = {
        items: [
            { key: 'notifications', icon: <BellOutlined />, label: 'Notifications' },
            { type: 'divider' },
            { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
        ],
        onClick: ({ key }) => {
            if (key === 'logout') handleLogout()
            if (key === 'notifications') navigate(`/${user?.role?.toLowerCase()}/dashboard`)
        },
    }

    return (
        <Layout style={{ minHeight: '100vh' }}>
            {/* Sidebar */}
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                style={{
                    background: '#2c3e50',
                    overflow: 'hidden',        // ← no scroll
                    height: '100vh',           // ← full height
                    position: 'sticky',        // ← stays in place
                    top: 0,                    // ← sticks to top
                    left: 0,                   // ← sticks to left
                }}
                width={240}
            >
                {/* Logo */}
                <div className="sidebar-logo">
                    <HeartOutlined style={{ color: '#C0392B', fontSize: 24 }} />
                    {!collapsed && (
                        <span className="sidebar-logo-text">Blood Bank</span>
                    )}
                </div>

                {/* Menu */}
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={getMenuItems(user?.role)}
                    onClick={({ key }) => navigate(key)}
                    style={{ background: '#2c3e50', borderRight: 'none' }}
                />
            </Sider>

            <Layout>
                {/* Header */}
                <Header className="app-header">
                    <Text strong style={{ fontSize: 16, color: '#2c3e50' }}>
                        Welcome, {user?.name} 👋
                    </Text>

                    <div className="header-right">
                        {/* Notification Bell */}
                        <Badge count={unreadCount} size="small">
                            <Button
                                type="text"
                                icon={<BellOutlined style={{ fontSize: 20 }} />}
                                onClick={() => navigate(`/${user?.role?.toLowerCase().replace('_', '/')}/dashboard`)}
                            />
                        </Badge>

                        {/* User Avatar Dropdown */}
                        <Dropdown menu={dropdownItems} placement="bottomRight">
                            <div className="header-user">
                                <Avatar
                                    style={{ backgroundColor: '#C0392B', cursor: 'pointer' }}
                                    icon={<UserOutlined />}
                                />
                                {user?.name && (
                                    <Text style={{ marginLeft: 8, cursor: 'pointer' }}>
                                        {user.name}
                                    </Text>
                                )}
                            </div>
                        </Dropdown>
                    </div>
                </Header>

                {/* Page Content */}
                <Content className="app-content">
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    )
}

export default AppLayout