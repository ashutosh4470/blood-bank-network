import axiosInstance from './axios'

export const createDonorProfile = (data) =>
  axiosInstance.post('/donor/profile', data)

export const getMyDonorProfile = () =>
  axiosInstance.get('/donor/profile')

export const updateDonorProfile = (data) =>
  axiosInstance.put('/donor/profile', data)

export const updateAvailability = (data) =>
  axiosInstance.patch('/donor/availability', data)

export const getDonationHistory = () =>
  axiosInstance.get('/donor/history')

export const getAllDonors = () =>
  axiosInstance.get('/donor/all')