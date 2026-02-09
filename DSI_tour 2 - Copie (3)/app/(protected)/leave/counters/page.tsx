"use client"

import React from "react"
import Link from "next/link"
import { CalendarDays, ArrowLeft, Users, CheckCircle, Clock } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useAuth } from "@/contexts/auth-context"
import { api, getLeaveCounterByEmployee, type Employee, type LeaveCounter } from "@/lib/api"

export default function LeaveCountersPage() {
  const { user, isAdmin, isManager } = useAuth()

  if (!user) return null

  // Employee Leave Counters Page
  if (user.role === "employee") {
    return <EmployeeLeaveCountersPage user={user} />
  }

  // Manager Leave Counters Page
  if (user.role === "manager") {
    return <ManagerLeaveCountersPage user={user} />
  }

  // Admin Leave Counters Page
  return <AdminLeaveCountersPage user={user} />
}

// Employee Leave Counters Component
function EmployeeLeaveCountersPage({ user }: { user: any }) {
  const [employee, setEmployee] = React.useState<Employee | null>(null)
  const [leaveCounter, setLeaveCounter] = React.useState<LeaveCounter | null>(null)

  React.useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const empRes = await api.employees.getEmployees()
        const found = empRes.data.find((e: any) => e.userId === user.id) || empRes.data[0]
        if (!mounted) return
        setEmployee(found)
        if (found) {
          const counters = await api.leave.getLeaveCounters({ employeeId: found.id })
          setLeaveCounter(counters.data[0] || null)
        }
      } catch (err) {
        console.error(err)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/leave">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Leave
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leave Counters</h1>
          <p className="text-muted-foreground">View your leave balance and usage.</p>
        </div>
      </div>

      {leaveCounter ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Current Year Counter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Leave Balance {leaveCounter.year}
              </CardTitle>
              <CardDescription>Your current leave entitlement and usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Entitlement</span>
                  <span className="text-sm">30 days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Days Taken</span>
                  <span className="text-sm text-orange-600">{leaveCounter.leavesTaken} days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Remaining Days</span>
                  <span className="text-sm font-bold text-green-600">{leaveCounter.remaining} days</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Status</span>
                  <Badge variant={leaveCounter.verified ? "default" : "secondary"}>
                    {leaveCounter.verified ? "Verified" : "Pending Verification"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Usage Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Usage Summary</CardTitle>
              <CardDescription>Breakdown of your leave usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Used this year</span>
                  </div>
                  <span className="text-sm font-medium">{leaveCounter.leavesTaken} days</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span className="text-sm">Available</span>
                  </div>
                  <span className="text-sm font-medium">{leaveCounter.remaining} days</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-8">
            <CalendarDays className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No leave counter data available</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Manager Leave Counters Component
function ManagerLeaveCountersPage({ user }: { user: any }) {
  const [teamEmployees, setTeamEmployees] = React.useState<Employee[]>([])
  const [counters, setCounters] = React.useState<LeaveCounter[]>([])

  React.useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const empRes = await api.employees.getEmployees()
        const found = empRes.data.find((e: any) => e.userId === user.id) || empRes.data[1]
        if (!mounted) return
        const team = empRes.data.filter((e: any) => e.serviceId === found.serviceId)
        setTeamEmployees(team)
        const countersRes = await api.leave.getLeaveCounters()
        setCounters(countersRes.data)
      } catch (err) {
        console.error(err)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/leave">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Leave
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team Leave Counters</h1>
          <p className="text-muted-foreground">View leave balances for your team members.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Leave Overview
          </CardTitle>
          <CardDescription>Leave counters for {teamEmployees.length} team members</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Days Taken</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {teamEmployees.map((employee) => {
                const counter = counters.find(c => c.employeeId === employee.id)
                return (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {employee.firstName[0]}{employee.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{employee.firstName} {employee.lastName}</p>
                          <p className="text-sm text-muted-foreground">{employee.functionLabel}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{counter?.year || "N/A"}</TableCell>
                    <TableCell>{counter?.leavesTaken || 0}</TableCell>
                    <TableCell className="font-medium text-green-600">{counter?.remaining || 0}</TableCell>
                    <TableCell>
                      <Badge variant={counter?.verified ? "default" : "secondary"}>
                        {counter?.verified ? "Verified" : "Pending"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

// Admin Leave Counters Component
function AdminLeaveCountersPage({ user }: { user: any }) {
  const [allEmployees, setAllEmployees] = React.useState<Employee[]>([])
  const [counters, setCounters] = React.useState<LeaveCounter[]>([])

  React.useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const empRes = await api.employees.getEmployees()
        if (!mounted) return
        setAllEmployees(empRes.data)
        const countersRes = await api.leave.getLeaveCounters()
        setCounters(countersRes.data)
      } catch (err) {
        console.error(err)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/leave">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Leave
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Leave Counters</h1>
          <p className="text-muted-foreground">Comprehensive view of all employee leave balances.</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Employee Leave Counters
          </CardTitle>
          <CardDescription>Leave balances for all {allEmployees.length} employees</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Days Taken</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Days Taken</TableHead>
                <TableHead>Remaining</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockEmployees.map((employee) => {
                const counter = getLeaveCounterByEmployee(employee.id)
                return (
                  <TableRow key={employee.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {employee.firstName[0]}{employee.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{employee.firstName} {employee.lastName}</p>
                          <p className="text-sm text-muted-foreground">{employee.functionLabel}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{employee.serviceLabel}</TableCell>
                    <TableCell>{counter?.year || "N/A"}</TableCell>
                    <TableCell>{counter?.leavesTaken || 0}</TableCell>
                    <TableCell className="font-medium text-green-600">{counter?.remaining || 0}</TableCell>
                    <TableCell>
                      <Badge variant={counter?.verified ? "default" : "secondary"}>
                        {counter?.verified ? "Verified" : "Pending"}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
