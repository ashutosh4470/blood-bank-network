import axiosInstance from './axios'

export const createAppointment = (data) =>
  axiosInstance.post('/appointment/create', data)

export const getMyAppointments = () =>
  axiosInstance.get('/appointment/my')

export const getHospitalAppointments = () =>
  axiosInstance.get('/appointment/hospital')

export const completeAppointment = (id) =>
  axiosInstance.patch(`/appointment/${id}/complete`)

export const cancelAppointment = (id) =>
  axiosInstance.patch(`/appointment/${id}/cancel`)