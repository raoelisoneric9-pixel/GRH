// ============================================================================
// EMPLOYEE (EMPLOYE)
// ============================================================================
export interface Employee {
  id: string
  im: string // Identifiant Matricule
  lastName: string // nom
  firstName: string // prenom
  sex: "M" | "F" // sexe
  gender: string // genre
  dateOfBirth: string // date_naissance
  age: number // age
  ageGroup: string // classe_d_age
  yearOfBirth: number // annee_de_naissance
  placeOfBirth: string // lieux_de_naissance
  retirementYear: number // annee_de_retraite
  cin: string // CIN
  cinDateIssue: string // date_de_delivrance
  cinPlaceIssue: string // lieux_de_delivrance
  cinDuplicate: boolean // duplicata
  cinDuplicatePlace?: string // lieux_de_duplicata
  address: string // adresse
  phone: string // contact
  email: string // e_mail
  locality: string // localite
  officeLocation: string // localite_bureau
  payrollLocation: string // localite_paie
  qrCodeToken?: string // QR_code_token
  profilePhoto?: string // photo_url
  // Family - situation_matrimoniale
  maritalStatus: string // situation_matrimoniale
  maritalStatusRef?: string // ref_situation_matrimoniale
  spouseName?: string // nom_conjoint
  spouseFunction?: string // fonction_conjoint
  spouseMinistry?: string // ministere_d_origine_du_conjoint
  children: {
    name: string // nom_de_l_enfant
    sex: "M" | "F" // sexe_de_l_enfant
    dateOfBirth: string // date_de_naissance_enfant
    age: number // age_enfant
  }[]
  emergencyContact: string // personne_a_contacter_en_cas_d_urgence
  // Career - carrière
  hireDate: string // date_d_embauche
  seniority: number // anciennete
  effectiveDate: string // date_d_effet
  grade: string // grade
  index: number // indice
  corpsCode: string // code_corps
  corpsBD: string // corps_BD
  latestSituation: string // derniere_situation
  welcomeCategory: string // categorie_d_accueil
  odeCategory: string // categorie_ODE
  chapter: string // chapitre
  soa: string // SOA
  diploma: string // diplome
  recruitmentDiploma: string // diplome_de_recrutement
  specializations: string[] // specialisations_et_ou_formation
  careerPath: string // parcours
  languages: string[] // langue_connues
  honoraryDistinctions: string[] // distinctions_honorifique
  paymentMethod: string // mode_paiement
  bank: string // banque
  augureAttachment?: string // rattachement_sur_augure
  // Assignment - affectation (FK references)
  directionId: string // id_direction (FK)
  directionLabel: string
  serviceId: string // id_service (FK)
  serviceLabel: string
  functionId: string // id_fonction (FK)
  functionLabel: string
  // System references
  userId?: string // id_user (FK)
  notificationId?: string // id_notification (FK)
  // Status
  status: "active" | "inactive" | "on_leave" // statut
}

// ============================================================================
// DIRECTION
// ============================================================================
export interface Direction {
  id: string // id_direction (PK)
  name: string // libelle
  code: string
  description?: string // description
}

// ============================================================================
// SERVICE
// ============================================================================
export interface Service {
  id: string // id_service (PK)
  directionId: string // id_direction (FK)
  name: string // libelle
  code: string
  description?: string // description
}

// ============================================================================
// FONCTION
// ============================================================================
export interface Function {
  id: string // id_fonction (PK)
  serviceId: string // id_service (FK)
  name: string // libelle
  code: string
  description?: string
}

// ============================================================================
// CONTRAT
// ============================================================================
export interface Contract {
  id: string // id_contrat (PK)
  employeeId: string // id_employe (FK)
  type: "CDI" | "CDD" | "Stage" | "Interim" // type_contrat
  startDate: string // date_debut
  endDate?: string // date_fin
  status: "active" | "expired" | "terminated" // statut
}

// ============================================================================
// DOCUMENT_RH
// ============================================================================
export interface HRDocument {
  id: string // id_document (PK)
  employeeId: string // id_employe (FK)
  employeeName: string
  type: "cv" | "contract" | "certificate" | "id" | "diploma" | "other" // type_document
  fileName: string // nom_fichier
  fileUrl: string // url
  uploadDate: string // date_upload
  comment?: string // commentaire
  size: string
}

// ============================================================================
// TYPE_CONGE
// ============================================================================
export interface LeaveType {
  id: string // id_type_conge (PK)
  label: string // libelle
  allowedDays: number // nb_jours_autorise
  color: string // UI color for calendar
}

// ============================================================================
// COMPTEUR_CONGE
// ============================================================================
export interface LeaveCounter {
  id: string // id_compteur (PK)
  employeeId: string // FK to employee
  year: number // annee
  leavesTaken: number // conge_deja_pris
  remaining: number // reliquat
  verified: boolean // verification
}

// ============================================================================
// DEMANDE_CONGE
// ============================================================================
export interface LeaveRequest {
  id: string // id_demande (PK)
  employeeId: string // FK
  employeeName: string
  planningId?: string // id_planning (FK)
  typeId: string // id_type_conge (FK)
  type: "annual" | "sick" | "maternity" | "paternity" | "special" | "unpaid"
  counterId?: string // id_compteur (FK)
  startDate: string // date_debut
  endDate: string // date_fin
  leaveYear: number
  placeOfEnjoyment: string
  reason: string // motif
  status: "pending" | "approved" | "rejected" // statut
  managerOpinion?: string
  managerComment?: string
  attachments?: string[]
  createdAt: string
}

// ============================================================================
// VALIDATION_CONGE
// ============================================================================
export interface LeaveValidation {
  id: string // id_validation (PK)
  requestId: string // id_demande (FK)
  directionId: string // id_direction (FK)
  decision: "approved" | "rejected" // decision
  comment?: string // commentaire
  decisionDate: string // date_decision
  validatorName: string
}

// ============================================================================
// PLANNING
// ============================================================================
export interface Planning {
  id: string // id_planning (PK)
  employeeId: string // id_employe (FK)
  employeeName: string
  date: string // date_jour
  startTime: string // heure_debut
  endTime: string // heure_fin
  breakStart?: string
  breakEnd?: string
  notes?: string
  status?: string // status
}

// ============================================================================
// POINTAGE
// ============================================================================
export interface AttendanceRecord {
  id: string // id_pointage (PK)
  employeeId: string // id_employe (FK)
  employeeName: string
  date: string // date_pointage
  entryTime?: string // heure_entree
  exitTime?: string // heure_sortie
  mode: "manual" | "app" | "biometric" // mode
  device?: string
  latitude?: number // latitude
  longitude?: number // longitude
  status: "present" | "absent" | "late" | "half_day" // statut
}

// ============================================================================
// UTILISATEUR
// ============================================================================
export interface SystemUser {
  id: string // id_user (PK)
  username: string // username
  email: string
  passwordHash?: string // password_hash (not exposed)
  role: "admin" | "manager" | "employee" // via id_role FK
  roleId: string // id_role (FK)
  adminId?: string // id_admin (FK)
  active: boolean // actif
  createdAt: string
  employeeId?: string // FK to employee
}

// Alias for backward compatibility
export type User = SystemUser

// ============================================================================
// ROLE
// ============================================================================
export interface Role {
  id: string // id_role (PK)
  name: string // libelle
  permissions: string[]
}

// ============================================================================
// ADMIN
// ============================================================================
export interface Admin {
  id: string // id_admin (PK)
  firstName: string // nom
  lastName: string // prénom
  email: string // e_mail
  phone: string // contact
}

// ============================================================================
// NOTIFICATION
// ============================================================================
export interface Notification {
  id: string // id_notification (PK)
  directionId?: string // id_direction (FK)
  type: "leave" | "document" | "attendance" | "system" | "announcement" // type
  title: string // titre
  message: string // message
  link?: string // lien
  read: boolean // lu
  createdAt: string // date_creation
}

// ============================================================================
// MEDICAL VISIT
// //
export interface MedicalVisit {
  id: string // id_visite (PK)
  employeeId: string // id_employe (FK)
  employeeName: string
  date: string // date_visite
  doctor: string // médecin
  diagnosis: string // diagnostic
  prescriptionId?: string // id_ordonnance (FK)
}

// ============================================================================
// MEDICAMENT
// ============================================================================
export interface Medication {
  id: string // id_medicament (PK)
  name: string // nom
  dosage: string // dosage
  form: string // forme
  stock: number // stock
  expirationDate: string // date_expiration
  unit: string // unite
}

// ============================================================================
// ORDONNANCE
// ============================================================================
export interface Prescription {
  id: string // id_ordonnance (PK)
  employeeId: string // id_employe (FK)
  employeeName: string
  date: string // date_creation
  diagnosis: string // diagnostique
  prescriber: string // prescripteur
  details: PrescriptionDetail[]
}

// ============================================================================
// DEMANDE_PRESCRIPTION
// ============================================================================
export interface PrescriptionRequest {
  id: string
  employeeId: string
  employeeName: string
  date: string
  diagnosis: string
  prescriber?: string
  details: PrescriptionDetail[]
  status: "pending" | "approved" | "rejected"
  managerOpinion?: string
  managerComment?: string
  createdAt: string
}

// ============================================================================
// DETAIL (Prescription Detail)
// ============================================================================
export interface PrescriptionDetail {
  id: string // id_detail (PK)
  prescriptionId: string // id_ordonnance (FK)
  medicationId: string // id_medicament (FK)
  medication: string // medication name for display
  quantity: number // quantite
  dosage: string // posologie
  stock?: number // from medication
  expirationDate?: string // from medication
}


export async function getLeaveRequestsByEmployee(employeeId: string): Promise<LeaveRequest[]> {
  const res = await api.leave.getLeaveRequests({ employeeId })
  return res.data
}

export async function getAttendanceByEmployee(employeeId: string): Promise<AttendanceRecord[]> {
  const res = await api.attendance.getAttendance({ employeeId })
  return res.data
}

export async function getDocumentsByEmployee(employeeId: string): Promise<HRDocument[]> {
  const res = await api.documents.getDocuments({ employeeId })
  return res.data
}

export async function getPrescriptionsByEmployee(employeeId: string): Promise<Prescription[]> {
  const res = await api.medical.getPrescriptions({ employeeId })
  return res.data
}

export async function getPrescriptionRequestsByEmployee(employeeId: string): Promise<PrescriptionRequest[]> {
  const res = await api.medical.getPrescriptionRequests({ employeeId })
  return res.data
}

export async function getPendingPrescriptionRequests(): Promise<PrescriptionRequest[]> {
  const res = await api.medical.getPrescriptionRequests({ status: "pending" })
  return res.data
}

export async function getContractsByEmployee(employeeId: string): Promise<Contract[]> {
  const res = await api.contracts.getContracts({ employeeId })
  return res.data
}

export async function getLeaveCounterByEmployee(employeeId: string): Promise<LeaveCounter | undefined> {
  const res = await api.leave.getLeaveCounters({ employeeId })
  return (res.data && res.data[0]) || undefined
}

export async function getPlanningsByEmployee(employeeId: string): Promise<Planning[]> {
  const res = await api.planning.getPlannings({ employeeId })
  return res.data
}

export async function getUnreadNotifications(): Promise<Notification[]> {
  const res = await api.notifications.getNotifications({ read: false })
  return res.data
}

export async function getEmployeeById(id: string): Promise<Employee | undefined> {
  const res = await api.employees.getEmployee(id)
  return res.data || undefined
}

export async function getServicesByDirection(directionId: string): Promise<Service[]> {
  const res = await api.organization.getServices()
  return res.data.filter((s: Service) => s.directionId === directionId)
}

export async function getFunctionsByService(serviceId: string): Promise<Function[]> {
  const res = await api.organization.getFunctions()
  return res.data.filter((f: Function) => f.serviceId === serviceId)
}

export async function getEmployeesByService(serviceId: string): Promise<Employee[]> {
  const res = await api.employees.getEmployees()
  return res.data.filter((e: Employee) => e.serviceId === serviceId)
}

// ============================================================================
// OFFICE LOCATIONS & GEOLOCATION
// ============================================================================

export interface OfficeLocation {
  id: string
  name: string
  latitude: number
  longitude: number
  radius: number // in meters
  address: string
}


// Calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3 // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180
  const φ2 = (lat2 * Math.PI) / 180
  const Δφ = ((lat2 - lat1) * Math.PI) / 180
  const Δλ = ((lon2 - lon1) * Math.PI) / 180

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

export function getCurrentPosition(): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser"))
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        })
      },
      (error) => {
        reject(new Error(`Geolocation error: ${error.message}`))
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    )
  })
}

export function isWithinGeofence(
  userLat: number,
  userLon: number,
  office: OfficeLocation
): boolean {
  const distance = calculateDistance(userLat, userLon, office.latitude, office.longitude)
  return distance <= office.radius
}

export async function findNearestOffice(userLat: number, userLon: number): Promise<OfficeLocation | null> {
  const res = await api.officeLocations.getOfficeLocations()
  const officeLocations: OfficeLocation[] = res.data

  let nearest: OfficeLocation | null = null
  let minDistance = Infinity

  for (const office of officeLocations) {
    const distance = calculateDistance(userLat, userLon, office.latitude, office.longitude)
    if (distance < minDistance) {
      minDistance = distance
      nearest = office
    }
  }

  return nearest
}

export function parseOfficeQRToken(qrCode: string): {
  isOfficeQR: boolean
  officeId?: string
  type?: "entry" | "exit"
} {
  // Expected format: "OFFICE:{officeId}:{entry|exit}"
  const match = qrCode.match(/^OFFICE:([^:]+):(entry|exit)$/)
  if (match) {
    return {
      isOfficeQR: true,
      officeId: match[1],
      type: match[2] as "entry" | "exit",
    }
  }
  return { isOfficeQR: false }
}

// =====================
// Simple HTTP API client
// =====================

const BASE_URL = (typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_BASE_URL) || "http://localhost:8000"

type ApiResponse<T> = Promise<{ data: T; status: number; ok: boolean; headers: Headers }>

function buildQuery(params?: Record<string, any>): string {
  if (!params) return ""
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null) return
    if (Array.isArray(v)) {
      v.forEach((val) => q.append(k, String(val)))
    } else {
      q.append(k, String(v))
    }
  })
  const s = q.toString()
  return s ? `?${s}` : ""
}

async function http<T = any>(path: string, options: RequestInit = {}): Promise<{ data: T; status: number; ok: boolean; headers: Headers }> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null
  const headers: any = { 'Content-Type': 'application/json', ...(options.headers as any) }
  if (token && !path.includes('/auth/login/')) headers['Authorization'] = `Bearer ${token}`
  const url = path.startsWith('http') ? path : `${BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`
  const res = await fetch(url, { ...options, headers })
  const status = res.status
  const ok = res.ok
  if (status === 204) return { data: null as any, status, ok, headers: res.headers }
  let data: any = null
  try {
    data = await res.json()
  } catch (e) {
    // ignore JSON parse errors for empty responses
  }
  if (!ok) {
    const err: any = new Error((data && data.message) || res.statusText)
    err.status = status
    err.response = data
    throw err
  }
  return { data, status, ok, headers: res.headers }
}

export const api = {
  auth: {
    login: async (username: string, password: string) => {
      const res = await http<{ refresh: string; access: string; user: any }>('/api/auth/login/', { method: 'POST', body: JSON.stringify({ username, password }) })
      if (res.data?.access && typeof window !== 'undefined') {
        localStorage.setItem('access_token', res.data.access)
        localStorage.setItem('refresh_token', res.data.refresh)
        localStorage.setItem('user', JSON.stringify(res.data.user))
      }
      return res.data
    },
    getCurrentUser: async () => {
      const res = await http<any>('/api/auth/login/')
      return res.data
    },
    logout: async () => {
      const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null
      if (refreshToken) {
        await http('/api/auth/logout/', { method: 'POST', body: JSON.stringify({ refresh: refreshToken }) })
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
      }
      return { success: true }
    },
  },

  employees: {
    getEmployees: (params?: any) => http<any>(`/employees${buildQuery(params)}`),
    getEmployee: (id: string) => http<any>(`/employees/${id}`),
    createEmployee: (payload: any) => http<any>('/employees', { method: 'POST', body: JSON.stringify(payload) }),
    updateEmployee: (id: string, payload: any) => http<any>(`/employees/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteEmployee: (id: string) => http<any>(`/employees/${id}`, { method: 'DELETE' }),
  },

  leave: {
    getLeaveCounters: (params?: any) => http<any>(`/leave-counters${buildQuery(params)}`),
    getLeaveTypes: () => http<any>('/leave-types'),
    getLeaveRequests: (params?: any) => http<any>(`/leave-requests${buildQuery(params)}`),
    createLeaveRequest: (payload: any) => http<any>('/leave-requests', { method: 'POST', body: JSON.stringify(payload) }),
    updateLeaveRequest: (id: string, payload: any) => http<any>(`/leave-requests/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  },

  organization: {
    getDirections: () => http<any>('/directions'),
    getServices: () => http<any>('/services'),
    getFunctions: () => http<any>('/functions'),
    createDirection: (d: any) => http<any>('/directions', { method: 'POST', body: JSON.stringify(d) }),
    createService: (s: any) => http<any>('/services', { method: 'POST', body: JSON.stringify(s) }),
    createFunction: (f: any) => http<any>('/functions', { method: 'POST', body: JSON.stringify(f) }),
  },

  medical: {
    getPrescriptions: (params?: any) => http<any>(`/prescriptions${buildQuery(params)}`),
    getPrescriptionRequests: (params?: any) => http<any>(`/prescription-requests${buildQuery(params)}`),
    createPrescriptionRequest: (payload: any) => http<any>('/prescription-requests', { method: 'POST', body: JSON.stringify(payload) }),
    updatePrescriptionRequest: (id: string, payload: any) => http<any>(`/prescription-requests/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  },

  notifications: {
    getNotifications: (params?: any) => http<any>(`/notifications${buildQuery(params)}`),
    markAsRead: (id: string) => http<any>(`/notifications/${id}`, { method: 'PATCH', body: JSON.stringify({ read: true }) }),
    markAllAsRead: () => http<any>('/notifications/mark-all-read', { method: 'POST' }),
    deleteNotification: (id: string) => http<any>(`/notifications/${id}`, { method: 'DELETE' }),
  },

  users: {
    getUsers: (params?: any) => http<any>(`/users${buildQuery(params)}`),
    getUser: (id: string) => http<any>(`/users/${id}`),
    createUser: (payload: any) => http<any>('/users', { method: 'POST', body: JSON.stringify(payload) }),
    updateUser: (id: string, payload: any) => http<any>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteUser: (id: string) => http<any>(`/users/${id}`, { method: 'DELETE' }),
    getRoles: () => http<any>('/roles'),
  },

  planning: {
    getPlannings: (params?: any) => http<any>(`/plannings${buildQuery(params)}`),
  },

  attendance: {
    getAttendance: (params?: any) => http<any>(`/attendance${buildQuery(params)}`),
    punch: (payload: any) => http<any>('/attendance/punch', { method: 'POST', body: JSON.stringify(payload) }),
  },

  documents: {
    getDocuments: (params?: any) => http<any>(`/documents${buildQuery(params)}`),
  },

  contracts: {
    getContracts: (params?: any) => http<any>(`/contracts${buildQuery(params)}`),
  },

  dashboard: {
    getOverview: () => http<any>('/dashboard/overview'),
  },

  officeLocations: {
    getOfficeLocations: () => http<any>('/office-locations'),
  },
}

// Named aliases for backward compatibility
export const authApi = api.auth
export const employeeApi = api.employees
export const leaveApi = api.leave
export const notificationApi = api.notifications
export const dashboardApi = api.dashboard
export const attendanceApi = api.attendance

// Helper wrappers (async)
export async function getPendingLeaveRequests(): Promise<LeaveRequest[]> {
  const res = await api.leave.getLeaveRequests({ status: 'pending' })
  return res.data
}

export async function getCurrentUserFromApi(): Promise<any> {
  return await api.auth.getCurrentUser()
}
