import axiosInstance from './axios'

export const createBloodRequest = (data) =>
  axiosInstance.post('/request/create', data)

export const getMyRequests = () =>
  axiosInstance.get('/request/my')

export const getRequestById = (id) =>
  axiosInstance.get(`/request/${id}`)

export const acceptRequest = (id) =>
  axiosInstance.patch(`/request/${id}/accept`)

export const fulfillRequest = (id) =>
  axiosInstance.patch(`/request/${id}/fulfill`)

export const getActiveRequests = () =>
  axiosInstance.get('/request/active')

export const getHospitalRequests = () =>
  axiosInstance.get('/request/hospital')

export const getMatchedRequestsForDonor = () =>
  axiosInstance.get('/request/matched')