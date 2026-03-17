import { http } from './http.js'

export async function apiLogin(body) {
  const { data } = await http.post('/auth/login', body)
  return data
}

export async function apiAdminClinic() {
  const { data } = await http.get('/admin/clinic')
  return data
}

export async function apiAdminUsers() {
  const { data } = await http.get('/admin/users')
  return data
}

export async function apiAdminCreateUser(body) {
  const { data } = await http.post('/admin/users', body)
  return data
}

// Patient functions
export async function apiBookAppointment(body) {
  const { data } = await http.post('/appointments', body)
  return data
}

export async function apiMyAppointments() {
  const { data } = await http.get('/appointments/my')
  return data
}

export async function apiAppointmentDetails(id) {
  const { data } = await http.get(`/appointments/${id}`)
  return data
}

export async function apiMyPrescriptions() {
  const { data } = await http.get('/prescriptions/my')
  return data
}

export async function apiMyReports() {
  const { data } = await http.get('/reports/my')
  return data
}

// Doctor functions
export async function apiDoctorQueue() {
  const { data } = await http.get('/doctor/queue')
  return data
}

export async function apiAddPrescription(appointmentId, body) {
  const { data } = await http.post(`/prescriptions/${appointmentId}`, body)
  return data
}

export async function apiAddReport(appointmentId, body) {
  const { data } = await http.post(`/reports/${appointmentId}`, body)
  return data
}

