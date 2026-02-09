"use client"

import React, { useState } from "react"
import { CalendarDays, Clock, CheckCircle, XCircle, User, FileText, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuth } from "@/contexts/auth-context"
import { api, getPendingLeaveRequests, getLeaveCounterByEmployee, type LeaveRequest, type Employee } from "@/lib/api"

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

export default function PendingLeavePage() {
  const { user, isAdmin, isManager } = useAuth()
  const [pendingRequests, setPendingRequests] = useState<LeaveRequest[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [leaveCounters, setLeaveCounters] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const [pending, empRes, countersRes] = await Promise.all([
          getPendingLeaveRequests(),
          api.employees.getEmployees(),
          api.leave.getLeaveCounters(),
        ])
        if (!mounted) return
        setPendingRequests(pending)
        setEmployees(empRes.data)
        setLeaveCounters(countersRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  if (!user) return null

  // Only managers and admins can access this page
  if (user.role === "employee") {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
            <CardDescription className="text-center">
              You don't have permission to view pending leave requests.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild>
              <Link href="/leave">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Leave Management
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Filter requests based on user role
  let filteredRequests = pendingRequests

  if (isManager && !isAdmin) {
    // Manager: show only requests from their team
    const managerEmployee = employees.find(emp => emp.userId === user.id)
    if (managerEmployee) {
      const teamEmployees = employees.filter(e => e.serviceId === managerEmployee.serviceId)
      filteredRequests = pendingRequests.filter(leave =>
        teamEmployees.some(emp => emp.firstName + ' ' + emp.lastName === leave.employeeName)
      )
    }
  }
  // Admin: show all pending requests

  const handleApprove = (requestId: string) => {
    setPendingRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'approved' as const } : req
      )
    )
  }

  const handleReject = (requestId: string) => {
    setPendingRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'rejected' as const } : req
      )
    )
  }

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
          <h1 className="text-2xl font-bold tracking-tight">Pending Leave Requests</h1>
          <p className="text-muted-foreground">
            Review and manage pending leave applications
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredRequests.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRequests.filter(req => {
                const reqDate = new Date(req.createdAt)
                const weekAgo = new Date()
                weekAgo.setDate(weekAgo.getDate() - 7)
                return reqDate >= weekAgo
              }).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Annual Leave</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRequests.filter(req => req.type === 'annual').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Sick Leave</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredRequests.filter(req => req.type === 'sick').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pending Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Requests</CardTitle>
          <CardDescription>
            {filteredRequests.length} request{filteredRequests.length !== 1 ? 's' : ''} awaiting approval
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRequests.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No pending leave requests</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((leave) => {
                const employee = employees.find(emp =>
                  emp.firstName + ' ' + emp.lastName === leave.employeeName
                )
                const leaveCounter = employee ? leaveCounters.find((lc: any) => lc.employeeId === employee.id) : null

                return (
                  <div key={leave.id} className="border rounded-lg p-4">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {leave.employeeName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-medium truncate">{leave.employeeName}</h3>
                          <Badge variant={getLeaveTypeBadgeVariant(leave.type)} className="capitalize">
                            {leave.type}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground mb-3">
                          <div>
                            <span className="font-medium">Period:</span>{" "}
                            {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="font-medium">Days:</span>{" "}
                            {Math.ceil((new Date(leave.endDate).getTime() - new Date(leave.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1}
                          </div>
                          <div>
                            <span className="font-medium">Reason:</span> {leave.reason}
                          </div>
                          <div>
                            <span className="font-medium">Location:</span> {leave.placeOfEnjoyment}
                          </div>
                        </div>

                        {leaveCounter && (
                          <div className="text-sm text-muted-foreground mb-3">
                            <span className="font-medium">Leave Balance:</span> {leaveCounter.remaining} days remaining
                          </div>
                        )}

                        <div className="flex gap-2">
                          {!isAdmin && (
                            <Button
                              size="sm"
                              onClick={() => handleApprove(leave.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Approve
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(leave.id)}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
