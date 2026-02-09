"use client"

import React, { useState } from "react"
import { CalendarDays, Clock, CheckCircle, XCircle, User, FileText, ArrowLeft, Filter } from "lucide-react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import {
  mockLeaveRequests,
  getEmployeesByService,
  mockEmployees,
} from "@/lib/mock-data"
import { LeaveRequest } from "@/lib/mock-data"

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

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "approved":
      return "default"
    case "rejected":
      return "destructive"
    case "pending":
      return "secondary"
    default:
      return "secondary"
  }
}

export default function AllLeavePage() {
  const { user, isAdmin, isManager } = useAuth()
  const [allRequests, setAllRequests] = useState<LeaveRequest[]>(mockLeaveRequests)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")

  if (!user) return null

  // Only managers and admins can access this page
  if (user.role === "employee") {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
            <CardDescription className="text-center">
              You don't have permission to view all leave requests.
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
  let filteredRequests = allRequests

  if (isManager && !isAdmin) {
    // Manager: show only requests from their team
    const managerEmployee = mockEmployees.find(emp => emp.userId === user.id)
    if (managerEmployee) {
      const teamEmployees = getEmployeesByService(managerEmployee.serviceId)
      filteredRequests = allRequests.filter(leave =>
        teamEmployees.some(emp => emp.firstName + ' ' + emp.lastName === leave.employeeName)
      )
    }
  }
  // Admin: show all requests

  // Apply additional filters
  if (statusFilter !== "all") {
    filteredRequests = filteredRequests.filter(req => req.status === statusFilter)
  }
  if (typeFilter !== "all") {
    filteredRequests = filteredRequests.filter(req => req.type === typeFilter)
  }

  const stats = {
    total: allRequests.length,
    pending: allRequests.filter(r => r.status === 'pending').length,
    approved: allRequests.filter(r => r.status === 'approved').length,
    rejected: allRequests.filter(r => r.status === 'rejected').length,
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
          <h1 className="text-2xl font-bold tracking-tight">All Leave Requests</h1>
          <p className="text-muted-foreground">
            Comprehensive view of all leave applications
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Requests</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="annual">Annual</SelectItem>
                  <SelectItem value="sick">Sick</SelectItem>
                  <SelectItem value="maternity">Maternity</SelectItem>
                  <SelectItem value="paternity">Paternity</SelectItem>
                  <SelectItem value="special">Special</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* All Requests List */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
          <CardDescription>
            {filteredRequests.length} request{filteredRequests.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRequests.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No leave requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((leave) => {
                const employee = mockEmployees.find(emp =>
                  emp.firstName + ' ' + emp.lastName === leave.employeeName
                )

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
                          <Badge variant={getStatusBadgeVariant(leave.status)} className="capitalize">
                            {leave.status}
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

                        <div className="text-sm text-muted-foreground">
                          <span className="font-medium">Requested:</span> {new Date(leave.createdAt).toLocaleDateString()}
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
