import { Routes, Route, Navigate } from 'react-router-dom'

// Auth
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'

// Common
import Home from './pages/common/Home'
import NotFound from './pages/common/NotFound'

// Donor
import DonorDashboard from './pages/donor/DonorDashboard'
import DonorProfile from './pages/donor/DonorProfile'
import DonorRequests from './pages/donor/DonorRequests'
import DonationHistory from './pages/donor/DonationHistory'
import MyAppointments from './pages/donor/MyAppointments'

// Recipient
import RecipientDashboard from './pages/recipient/RecipientDashboard'
import CreateRequest from './pages/recipient/CreateRequest'
import MyRequests from './pages/recipient/MyRequests'

// Hospital
import HospitalDashboard from './pages/hospital/HospitalDashboard'
import HospitalProfile from './pages/hospital/HospitalProfile'
import BloodInventory from './pages/hospital/BloodInventory'
import BloodRequests from './pages/hospital/BloodRequests'
import HospitalAppointments from './pages/hospital/HospitalAppointments'

// Admin
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageUsers from './pages/admin/ManageUsers'
import ManageHospitals from './pages/admin/ManageHospitals'
import ManageRequests from './pages/admin/ManageRequests'

// Guards
import ProtectedRoute from './components/common/ProtectedRoute'
import RoleRoute from './components/common/RoleRoute'

// Layout
import AppLayout from './components/common/AppLayout'

const App = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Donor Routes */}
      <Route path="/donor" element={
        <RoleRoute allowedRoles={['DONOR']}>
          <AppLayout />
        </RoleRoute>
      }>
        <Route path="dashboard" element={<DonorDashboard />} />
        <Route path="profile" element={<DonorProfile />} />
        <Route path="requests" element={<DonorRequests />} />
        <Route path="history" element={<DonationHistory />} />
        <Route path="appointments" element={<MyAppointments />} />
      </Route>

      {/* Recipient Routes */}
      <Route path="/recipient" element={
        <RoleRoute allowedRoles={['RECIPIENT']}>
          <AppLayout />
        </RoleRoute>
      }>
        <Route path="dashboard" element={<RecipientDashboard />} />
        <Route path="request" element={<CreateRequest />} />
        <Route path="requests" element={<MyRequests />} />
      </Route>

      {/* Hospital Routes */}
      <Route path="/hospital" element={
        <RoleRoute allowedRoles={['HOSPITAL_ADMIN']}>
          <AppLayout />
        </RoleRoute>
      }>
        <Route path="dashboard" element={<HospitalDashboard />} />
        <Route path="profile" element={<HospitalProfile />} />
        <Route path="inventory" element={<BloodInventory />} />
        <Route path="requests" element={<BloodRequests />} />
        <Route path="appointments" element={<HospitalAppointments />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={
        <RoleRoute allowedRoles={['SUPER_ADMIN']}>
          <AppLayout />
        </RoleRoute>
      }>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="hospitals" element={<ManageHospitals />} />
        <Route path="requests" element={<ManageRequests />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App