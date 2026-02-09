"use client"

import React, { useState, useEffect } from "react"

import { Users, CalendarClock, Clock, Bell, TrendingUp, ArrowRight, FileText, CheckCircle, XCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"
import { dashboardApi, leaveApi, attendanceApi, notificationApi, employeeApi, api, type Employee, type AttendanceRecord, type LeaveRequest, type HRDocument, type Notification } from "@/lib/api"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { toast } from "sonner"

const attendanceChartData = [
  { month: "Jul", present: 145, absent: 8 },
  { month: "Aug", present: 142, absent: 11 },
  { month: "Sep", present: 148, absent: 5 },
  { month: "Oct", present: 140, absent: 13 },
  { month: "Nov", present: 147, absent: 6 },
  { month: "Dec", present: 144, absent: 9 },
]

const chartConfig = {
  present: {
    label: "Présent",
    color: "hsl(var(--chart-2))",
  },
  absent: {
    label: "Absent",
    color: "hsl(var(--chart-4))",
  },
}

function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  description,
}: {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  trend?: { value: number; positive: boolean }
  description?: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className={`text-xs ${trend.positive ? "text-green-600" : "text-red-600"} flex items-center gap-1 mt-1`}>
            <TrendingUp className={`h-3 w-3 ${!trend.positive && "rotate-180"}`} />
            {trend.positive ? "+" : ""}
            {trend.value}% par rapport au mois dernier
          </p>
        )}
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  )
}

function getLeaveTypeBadgeVariant(type: string) {
  switch (type) {
    case "annual":
      return "default"
    case "sick":
      return "destructive"
    case "maternity":
    case "paternity":
      return "secondary"
    case "special":
      return "outline"
    default:
      return "secondary"
  }
}

export default function DashboardPage() {
  const { user, isAdmin, isManager } = useAuth()

  if (!user) return null

  // Employee Dashboard
  if (user.role === "employee") {
    return <EmployeeDashboard user={user} />
  }

  // Manager Dashboard
  if (user.role === "manager") {
    return <ManagerDashboard user={user} />
  }

  // Admin Dashboard
  return <AdminDashboard user={user} />
}

// Employee Dashboard Component
function EmployeeDashboard({ user }: { user: any }) {
  const [employee, setEmployee] = React.useState<Employee | null>(null)
  const [myLeaves, setMyLeaves] = React.useState<LeaveRequest[]>([])
  const [myAttendance, setMyAttendance] = React.useState<AttendanceRecord[]>([])
  const [myDocuments, setMyDocuments] = React.useState<HRDocument[]>([])
  const [unreadNotifications, setUnreadNotifications] = React.useState<Notification[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const empRes = await employeeApi.getEmployees()
        const found = empRes.data.find((e: any) => e.userId === user.id) || empRes.data[0]
        if (!mounted) return
        setEmployee(found)

        const [leavesRes, attRes, docsRes, notifRes] = await Promise.all([
          leaveApi.getLeaveRequests({ employeeId: found.id }),
          attendanceApi.getAttendance({ employeeId: found.id }),
          api.documents.getDocuments({ employeeId: found.id }),
          notificationApi.getNotifications({ employeeId: found.id, read: false }),
        ])

        if (!mounted) return
        setMyLeaves(leavesRes.data || [])
        setMyAttendance(attRes.data || [])
        setMyDocuments(docsRes.data || [])
        setUnreadNotifications(notifRes.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  const today = new Date().toISOString().split("T")[0]
  const todayAttendance = myAttendance.filter((a) => a.date === today)
  const recentAttendance = myAttendance.slice(0, 5)
  const leaveRequests = myLeaves.slice(0, 5)

  if (loading) return <div className="text-center py-8"><Loader2 className="mx-auto animate-spin" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mon tableau de bord</h1>
        <p className="text-muted-foreground">Bienvenue, {user.name} ! Voici votre aperçu personnel.</p>
      </div>

      {/* Personal Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Demandes de congé" value={myLeaves.length} icon={CalendarClock} />
        <StatCard
          title="Présence aujourd'hui"
          value={todayAttendance.length > 0 ? (todayAttendance[0].status === 'present' ? 'Présent' : 'Absent') : 'Non enregistré'}
          icon={Clock}
        />
        <StatCard title="Documents" value={myDocuments.length} icon={FileText} />
        <StatCard title="Notifications non lues" value={unreadNotifications.length} icon={Bell} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Leave Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Mes demandes de congé</CardTitle>
            <CardDescription>Vos demandes de congé récentes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leaveRequests.map((leave) => (
                <div key={leave.id} className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${leave.status === 'approved' ? 'bg-green-100' : leave.status === 'rejected' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                    {leave.status === 'approved' ? <CheckCircle className="h-4 w-4 text-green-600" /> :
                     leave.status === 'rejected' ? <XCircle className="h-4 w-4 text-red-600" /> :
                     <Clock className="h-4 w-4 text-yellow-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium capitalize">{leave.type === 'annual' ? 'Congé annuel' : leave.type === 'sick' ? 'Congé maladie' : leave.type === 'maternity' ? 'Congé maternité' : leave.type === 'paternity' ? 'Congé paternité' : 'Congé spécial'}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(leave.startDate).toLocaleDateString('fr-FR')} - {new Date(leave.endDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <Badge variant={leave.status === 'approved' ? 'default' : leave.status === 'rejected' ? 'destructive' : 'secondary'}>
                    {leave.status === 'approved' ? 'Approuvé' : leave.status === 'rejected' ? 'Rejeté' : 'En attente'}
                  </Badge>
                </div>
              ))}
              {leaveRequests.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune demande de congé</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Attendance */}
        <Card>
          <CardHeader>
            <CardTitle>Pointage récent</CardTitle>
            <CardDescription>Votre historique de pointage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAttendance.map((record) => (
                <div key={record.id} className="flex items-center gap-4">
                  <div className={`p-2 rounded-full ${record.status === 'present' ? 'bg-green-100' : record.status === 'absent' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                    {record.status === 'present' ? <CheckCircle className="h-4 w-4 text-green-600" /> :
                     record.status === 'absent' ? <XCircle className="h-4 w-4 text-red-600" /> :
                     <Clock className="h-4 w-4 text-yellow-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{new Date(record.date).toLocaleDateString('fr-FR')}</p>
                    <p className="text-xs text-muted-foreground">
                      {record.entryTime && record.exitTime ? `${record.entryTime} - ${record.exitTime}` : 'Non enregistré'}
                    </p>
                  </div>
                  <Badge variant={record.status === 'present' ? 'default' : record.status === 'absent' ? 'destructive' : 'secondary'}>
                    {record.status === 'present' ? 'Présent' : record.status === 'absent' ? 'Absent' : 'Retard'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions rapides</CardTitle>
          <CardDescription>Tâches courantes que vous pouvez effectuer</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/leave">Demander un congé</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/documents">Voir les documents</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/attendance">Vérifier le pointage</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Manager Dashboard Component
function ManagerDashboard({ user }: { user: any }) {
  const [teamEmployees, setTeamEmployees] = React.useState<Employee[]>([])
  const [pendingLeaves, setPendingLeaves] = React.useState<LeaveRequest[]>([])
  const [teamAttendance, setTeamAttendance] = React.useState<AttendanceRecord[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const empRes = await employeeApi.getEmployees()
        const found = empRes.data.find((e: any) => e.userId === user.id) || empRes.data[1]
        if (!mounted) return
        const team = empRes.data.filter((e: any) => e.serviceId === found.serviceId)
        setTeamEmployees(team)

        const [leavesRes, attRes] = await Promise.all([
          leaveApi.getLeaveRequests({ status: 'pending' }),
          attendanceApi.getAttendance(),
        ])

        if (!mounted) return
        // Filter leaves for team members
        const leavesForTeam = (leavesRes.data || []).filter((l: any) => team.some((t: Employee) => t.id === l.employeeId))
        const attendanceForTeam = (attRes.data || []).filter((a: any) => team.some((t: Employee) => t.id === a.employeeId))

        setPendingLeaves(leavesForTeam)
        setTeamAttendance(attendanceForTeam)
      } catch (err) {
        console.error(err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  const today = new Date().toISOString().split('T')[0]
  const todayAttendance = teamAttendance.filter(a => a.date === today)

  if (loading) return <div className="text-center py-8"><Loader2 className="mx-auto animate-spin" /></div>

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tableau de bord Manager</h1>
        <p className="text-muted-foreground">Bienvenue, {user.name}! Voici votre aperçu d'équipe.</p>
      </div>

      {/* Team Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Membres de l'équipe" value={teamEmployees.length} icon={Users} />
        <StatCard
          title="Approbations en attente"
          value={pendingLeaves.length}
          icon={CalendarClock}
          description="Demandes de congé"
        />
        <StatCard
          title="Pointage aujourd'hui"
          value={`${todayAttendance.filter(a => a.status === 'present').length}/${todayAttendance.length}`}
          icon={Clock}
          description="Équipe présente aujourd'hui"
        />
        <StatCard title="Notifications non lues" value={0} icon={Bell} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Leave Approvals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Approbations de congé en attente</CardTitle>
              <CardDescription>Demandes en attente de votre approbation</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leave">
                Voir tout <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingLeaves.slice(0, 5).map((leave) => (
                <div key={leave.id} className="flex items-center gap-4">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {leave.employeeName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{leave.employeeName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={getLeaveTypeBadgeVariant(leave.type)} className="capitalize">
                    {leave.type}
                  </Badge>
                </div>
              ))}
              {pendingLeaves.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No pending requests</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Team Attendance Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Pointage de l'équipe aujourd'hui</CardTitle>
            <CardDescription>Statut de pointage de votre équipe aujourd'hui</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todayAttendance.map((record) => {
                const employee = teamEmployees.find(e => e.id === record.employeeId)
                return (
                  <div key={record.id} className="flex items-center gap-4">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="text-xs bg-primary/10 text-primary">
                        {employee?.firstName[0]}{employee?.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{employee?.firstName} {employee?.lastName}</p>
                      <p className="text-xs text-muted-foreground">
                        {record.entryTime && record.exitTime ? `${record.entryTime} - ${record.exitTime}` : 'Non enregistré'}
                      </p>
                    </div>
                    <Badge variant={record.status === 'present' ? 'default' : record.status === 'absent' ? 'destructive' : 'secondary'}>
                      {record.status === 'present' ? 'Présent' : record.status === 'absent' ? 'Absent' : 'Retard'}
                    </Badge>
                  </div>
                )
              })}
              {todayAttendance.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucun enregistrement de pointage pour aujourd'hui</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Manager</CardTitle>
          <CardDescription>Tâches courantes de gestion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/leave">Approuver les congés</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/employees">Voir l'équipe</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/attendance">Pointage de l'équipe</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/reports">Voir les rapports</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Admin Dashboard Component
function AdminDashboard({ user }: { user: any }) {
  const [allEmployees, setAllEmployees] = React.useState<Employee[]>([])
  const [pendingLeaves, setPendingLeaves] = React.useState<LeaveRequest[]>([])
  const [todayPresentCount, setTodayPresentCount] = React.useState<number>(0)
  const [unreadNotifications, setUnreadNotifications] = React.useState<Notification[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [empRes, leavesRes, attRes, notifRes] = await Promise.all([
          employeeApi.getEmployees(),
          leaveApi.getLeaveRequests({ status: 'pending' }),
          attendanceApi.getAttendance(),
          notificationApi.getNotifications({ read: false }),
        ])
        if (!mounted) return
        setAllEmployees(empRes.data || [])
        setPendingLeaves(leavesRes.data || [])
        const today = new Date().toISOString().split('T')[0]
        const presentCount = (attRes.data || []).filter((a: any) => a.date === today && a.status === 'present').length
        setTodayPresentCount(presentCount)
        setUnreadNotifications(notifRes.data || [])
      } catch (err) {
        console.error(err)
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="text-center py-8"><Loader2 className="mx-auto animate-spin" /></div>

  const totalEmployees = allEmployees.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tableau de bord Admin</h1>
        <p className="text-muted-foreground">Bienvenue, {user.name}! Voici l'aperçu du système.</p>
      </div>

      {/* System Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Employés total" value={totalEmployees} icon={Users} trend={{ value: 2.5, positive: true }} />
        <StatCard
          title="Congés en attente"
          value={pendingLeaves.length}
          icon={CalendarClock}
          description="En attente d'approbation"
        />
        <StatCard
          title="Pointage aujourd'hui"
          value={`${todayPresentCount}/${totalEmployees}`}
          icon={Clock}
          description={`${Math.round((todayPresentCount / Math.max(1, totalEmployees)) * 100)}% présent`}
        />
        <StatCard title="Notifications non lues" value={unreadNotifications.length} icon={Bell} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Attendance Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Aperçu du pointage mensuel</CardTitle>
            <CardDescription>Statistiques de pointage des 6 derniers mois</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceChartData}>
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="present" fill="var(--color-present)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="absent" fill="var(--color-absent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Pending Leave Requests */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Demandes de congé en attente</CardTitle>
              <CardDescription>Dernières demandes en attente d'approbation</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leave">
                Voir tout <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {pendingLeaves.slice(0, 5).map((leave) => (
                <div key={leave.id} className="flex items-center gap-4">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {leave.employeeName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{leave.employeeName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={getLeaveTypeBadgeVariant(leave.type)} className="capitalize">
                    {leave.type}
                  </Badge>
                </div>
              ))}
              {pendingLeaves.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No pending requests</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions administratives</CardTitle>
          <CardDescription>Tâches de gestion du système</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/admin/users">Gérer les utilisateurs</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/roles">Gérer les rôles</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/employees">Tous les employés</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/reports">Rapports du système</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Announcements */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Annonces et notifications</CardTitle>
            <CardDescription>Mises à jour et alertes importantes</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/notifications">
              Voir tout <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {unreadNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                  !notification.read ? "bg-primary/5" : "bg-muted/30"
                }`}
              >
                <div
                  className={`mt-1 h-2 w-2 rounded-full flex-shrink-0 ${!notification.read ? "bg-primary" : "bg-muted-foreground/30"}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{notification.title}</p>
                    <Badge variant="outline" className="text-xs capitalize">
                      {notification.type}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{notification.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
