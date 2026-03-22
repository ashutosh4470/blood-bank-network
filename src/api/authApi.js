import axiosInstance from './axios'

export const registerUser = (data) =>
  axiosInstance({
    method: 'POST',
    url: '/auth/register',
    data: data,
  })

export const loginUser = (data) =>
  axiosInstance({
    method: 'POST',
    url: '/auth/login',
    data: data,
  })