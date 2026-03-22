import axiosInstance from './axios'

export const registerHospital = (data) =>
  axiosInstance.post('/hospital/register', data)

export const getMyHospital = () =>
  axiosInstance.get('/hospital/profile')

export const updateHospital = (data) =>
  axiosInstance.put('/hospital/profile', data)

export const getInventory = () =>
  axiosInstance.get('/hospital/inventory')

export const updateInventory = (data) =>
  axiosInstance.put('/hospital/inventory', data)

export const getAllPublicHospitals = () =>
  axiosInstance.get('/hospital/public/all')