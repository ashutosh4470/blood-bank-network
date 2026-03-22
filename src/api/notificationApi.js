import axiosInstance from './axios'

export const getMyNotifications = () =>
  axiosInstance.get('/notifications')

export const getUnreadNotifications = () =>
  axiosInstance.get('/notifications/unread')

export const getUnreadCount = () =>
  axiosInstance.get('/notifications/unread/count')

export const markAsRead = (id) =>
  axiosInstance.patch(`/notifications/${id}/read`)

export const markAllAsRead = () =>
  axiosInstance.patch('/notifications/read-all')

export const deleteNotification = (id) =>
  axiosInstance.delete(`/notifications/${id}`)