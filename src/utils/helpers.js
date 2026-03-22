import dayjs from 'dayjs'

export const formatDate = (date) => {
  if (!date) return 'N/A'
  return dayjs(date).format('DD MMM YYYY')
}

export const formatDateTime = (date) => {
  if (!date) return 'N/A'
  return dayjs(date).format('DD MMM YYYY, hh:mm A')
}

export const getStatusColor = (status) => {
  const colors = {
    PENDING: 'orange',
    MATCHED: 'blue',
    FULFILLED: 'green',
    EXPIRED: 'red',
    SCHEDULED: 'blue',
    COMPLETED: 'green',
    CANCELLED: 'red',
  }
  return colors[status] || 'default'
}

export const getUrgencyColor = (urgency) => {
  const colors = {
    LOW: 'green',
    MEDIUM: 'orange',
    CRITICAL: 'red',
  }
  return colors[urgency] || 'default'
}

export const getBloodGroupColor = (bg) => {
  const colors = {
    'A+': '#e74c3c', 'A-': '#c0392b',
    'B+': '#e67e22', 'B-': '#d35400',
    'O+': '#27ae60', 'O-': '#1e8449',
    'AB+': '#8e44ad', 'AB-': '#6c3483',
  }
  return colors[bg] || '#2c3e50'
}