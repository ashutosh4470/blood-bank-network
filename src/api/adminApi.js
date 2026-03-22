import axiosInstance from './axios'

export const getDashboardStats = () =>
  axiosInstance.get('/admin/stats')

export const getAllUsers = () =>
  axiosInstance.get('/admin/users')

export const getAllDonorsAdmin = () =>
  axiosInstance.get('/admin/donors')

export const getAllHospitalsAdmin = () =>
  axiosInstance.get('/admin/hospitals')

export const getPendingHospitals = () =>
  axiosInstance.get('/admin/hospitals/pending')

export const verifyHospital = (id) =>
  axiosInstance.patch(`/admin/hospital/${id}/verify`)

export const rejectHospital = (id, data) =>
  axiosInstance.patch(`/admin/hospital/${id}/reject`, data)

export const getAllRequestsAdmin = () =>
  axiosInstance.get('/admin/requests')

export const deleteUser = (id) =>
  axiosInstance.delete(`/admin/user/${id}`)