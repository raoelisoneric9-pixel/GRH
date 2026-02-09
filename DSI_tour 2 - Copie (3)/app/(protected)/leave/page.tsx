"use client"

import React from "react"
import Link from "next/link"
import { CalendarDays, Plus, Clock, CheckCircle, XCircle, Users, ArrowRight, FileText } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"
import {
  mockEmployees,
  getPendingLeaveRequests,
  getLeaveRequestsByEmployee,
  getEmployeesByService,
  getLeaveCounterByEmployee,
} from "@/lib/mock-data"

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

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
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
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  )
}

export default function LeavePage() {
  const { user, isAdmin, isManager } = useAuth()

  if (!user) return null

  // Employee Leave Page
  if (user.role === "employee") {
    return <EmployeeLeavePage user={user} />
  }

  // Manager Leave Page
  if (user.role === "manager") {
    return <ManagerLeavePage user={user} />
  }

  // Admin Leave Page
  return <AdminLeavePage user={user} />
}

// Employee Leave Page Component
function EmployeeLeavePage({ user }: { user: any }) {
  // Mock employee data - in real app, this would come from user.employeeId
  const employee = mockEmployees[0] // Using first employee as example
  const myLeaves = getLeaveRequestsByEmployee(employee.id)
  const leaveCounter = getLeaveCounterByEmployee(employee.id)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Gestion des congés</h1>
        <p className="text-muted-foreground">Gérez vos demandes de congé et consultez votre solde de congé.</p>
      </div>

      {/* Leave Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Congé annuel" value={leaveCounter?.remaining || 25} icon={CalendarDays} description="jours restants" />
        <StatCard title="Congé maladie" value={10} icon={FileText} description="jours restants" />
        <StatCard title="Demandes en attente" value={myLeaves.filter(l => l.status === 'pending').length} icon={Clock} />
        <StatCard title="Approuvées cette année" value={myLeaves.filter(l => l.status === 'approved').length} icon={CheckCircle} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Leave Requests */}
        <Card>
          <CardHeader>
            <CardTitle>Mes demandes de congé</CardTitle>
            <CardDescription>Vos récentes demandes de congé</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {myLeaves.slice(0, 5).map((leave) => (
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
              {myLeaves.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune demande de congé</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
            <CardDescription>Tâches courantes de gestion des congés</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full" asChild>
                <Link href="/leave/new">
                  <Plus className="mr-2 h-4 w-4" />
                  Demander un nouveau congé
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/counters">Voir les soldes</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/types">Types de congés</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Manager Leave Page Component
function ManagerLeavePage({ user }: { user: any }) {
  // Mock manager data - in real app, this would come from user.employeeId
  const managerEmployee = mockEmployees[1] // Using second employee as manager example
  const teamEmployees = getEmployeesByService(managerEmployee.serviceId)
  const pendingLeaves = getPendingLeaveRequests()
  const teamLeaves = pendingLeaves.filter(leave =>
    teamEmployees.some(emp => emp.firstName + ' ' + emp.lastName === leave.employeeName)
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Gestion des congés</h1>
        <p className="text-muted-foreground">Gérez les demandes de congé de votre équipe et les approbations.</p>
      </div>

      {/* Team Leave Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Membres de l'équipe" value={teamEmployees.length} icon={Users} />
        <StatCard title="Approbations en attente" value={teamLeaves.length} icon={Clock} description="de votre équipe" />
        <StatCard title="Approuvées ce mois" value={15} icon={CheckCircle} />
        <StatCard title="Total des demandes" value={pendingLeaves.length} icon={CalendarDays} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Approvals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Approbations en attente</CardTitle>
              <CardDescription>Demandes de congé de votre équipe</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leave/pending">
                Voir tout <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {teamLeaves.slice(0, 5).map((leave) => (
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
              {teamLeaves.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune demande en attente de votre équipe</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions de gestion</CardTitle>
            <CardDescription>Tâches courantes de gestion</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full" asChild>
                <Link href="/leave/pending">
                  <Clock className="mr-2 h-4 w-4" />
                  Examiner les demandes
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/all">Tous les congés</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/counters">Soldes de l'équipe</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Admin Leave Page Component
function AdminLeavePage({ user }: { user: any }) {
  const pendingLeaves = getPendingLeaveRequests()
  const totalEmployees = mockEmployees.length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Gestion des congés</h1>
        <p className="text-muted-foreground">Gestion complète et surveillance des congés.</p>
      </div>

      {/* System Leave Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Employés total" value={totalEmployees} icon={Users} />
        <StatCard title="Approbations en attente" value={pendingLeaves.length} icon={Clock} description="système complet" />
        <StatCard title="Approuvées ce mois" value={42} icon={CheckCircle} />
        <StatCard title="Types de congés" value={4} icon={CalendarDays} description="configurés" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* System Overview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Aperçu du système</CardTitle>
              <CardDescription>Toutes les demandes de congé en attente</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leave/pending">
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
                      {new Date(leave.startDate).toLocaleDateString('fr-FR')} - {new Date(leave.endDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <Badge variant={getLeaveTypeBadgeVariant(leave.type)} className="capitalize">
                    {leave.type === 'annual' ? 'Annuel' : leave.type === 'sick' ? 'Maladie' : leave.type === 'maternity' ? 'Maternité' : leave.type === 'paternity' ? 'Paternité' : 'Spécial'}
                  </Badge>
                </div>
              ))}
              {pendingLeaves.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune demande en attente</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Administrative Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Actions administratives</CardTitle>
            <CardDescription>Gestion des congés système</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full" asChild>
                <Link href="/leave/pending">
                  <Clock className="mr-2 h-4 w-4" />
                  Examiner tous les en attente
                </Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/all">Tous les enregistrements</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/counters">Soldes</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/leave/types">Configurer les types</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


