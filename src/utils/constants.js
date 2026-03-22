export const API_BASE_URL = 'http://localhost:8082/api'

export const ROLES = {
  DONOR: 'DONOR',
  RECIPIENT: 'RECIPIENT',
  HOSPITAL_ADMIN: 'HOSPITAL_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
}

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']

export const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'CRITICAL']

export const REQUEST_STATUS = {
  PENDING: 'PENDING',
  MATCHED: 'MATCHED',
  FULFILLED: 'FULFILLED',
  EXPIRED: 'EXPIRED',
}

export const APPOINTMENT_STATUS = {
  SCHEDULED: 'SCHEDULED',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
}

export const ROLE_REDIRECTS = {
  DONOR: '/donor/dashboard',
  RECIPIENT: '/recipient/dashboard',
  HOSPITAL_ADMIN: '/hospital/dashboard',
  SUPER_ADMIN: '/admin/dashboard',
}