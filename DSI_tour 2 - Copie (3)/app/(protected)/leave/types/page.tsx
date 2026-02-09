"use client"

import React, { useState } from "react"
import Link from "next/link"
import { CalendarDays, ArrowLeft, Plus, Edit, Trash2, Users } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { api, type LeaveType } from "@/lib/api"

export default function LeaveTypesPage() {
  const { user, isAdmin } = useAuth()
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingType, setEditingType] = useState<LeaveType | null>(null)
  const [newType, setNewType] = useState({
    label: "",
    allowedDays: 0,
    color: "bg-blue-500"
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const res = await api.leave.getLeaveTypes()
        if (!mounted) return
        setLeaveTypes(res.data)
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

  // Only admins can access this page
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">Access Denied</CardTitle>
            <CardDescription className="text-center">
              You don't have permission to manage leave types.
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

  const handleAddType = async () => {
    if (newType.label && newType.allowedDays > 0) {
      try {
        const created = await api.leave.createLeaveType({ label: newType.label, allowedDays: newType.allowedDays, color: newType.color })
        setLeaveTypes(prev => [...prev, created])
        setNewType({ label: "", allowedDays: 0, color: "bg-blue-500" })
        setIsAddDialogOpen(false)
        toast.success("Leave type created")
      } catch (err) {
        console.error(err)
        toast.error("Failed to create leave type")
      }
    }
  }

  const handleEditType = (type: LeaveType) => {
    setEditingType(type)
    setNewType({
      label: type.label,
      allowedDays: type.allowedDays,
      color: type.color
    })
  }

  const handleUpdateType = async () => {
    if (editingType && newType.label && newType.allowedDays > 0) {
      try {
        const updated = await api.leave.updateLeaveType(editingType.id, { label: newType.label, allowedDays: newType.allowedDays, color: newType.color })
        setLeaveTypes(leaveTypes.map(type => (type.id === editingType.id ? updated : type)))
        setEditingType(null)
        setNewType({ label: "", allowedDays: 0, color: "bg-blue-500" })
        toast.success('Leave type updated')
      } catch (err) {
        console.error(err)
        toast.error('Failed to update leave type')
      }
    }
  }

  const handleDeleteType = async (id: string) => {
    try {
      await api.leave.deleteLeaveType(id)
      setLeaveTypes(leaveTypes.filter(type => type.id !== id))
      toast.success('Leave type deleted')
    } catch (err) {
      console.error(err)
      toast.error('Failed to delete leave type')
    }
  }

  const colorOptions = [
    { value: "bg-blue-500", label: "Blue" },
    { value: "bg-red-500", label: "Red" },
    { value: "bg-green-500", label: "Green" },
    { value: "bg-yellow-500", label: "Yellow" },
    { value: "bg-purple-500", label: "Purple" },
    { value: "bg-pink-500", label: "Pink" },
    { value: "bg-orange-500", label: "Orange" },
    { value: "bg-gray-500", label: "Gray" }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/leave">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Leave
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Leave Types Management</h1>
            <p className="text-muted-foreground">Configure and manage leave types for the organization.</p>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Leave Type
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Leave Type</DialogTitle>
              <DialogDescription>
                Create a new leave type for the organization.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="label" className="text-right">
                  Label
                </Label>
                <Input
                  id="label"
                  value={newType.label}
                  onChange={(e) => setNewType({ ...newType, label: e.target.value })}
                  className="col-span-3"
                  placeholder="e.g., Annual Leave"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="days" className="text-right">
                  Days Allowed
                </Label>
                <Input
                  id="days"
                  type="number"
                  value={newType.allowedDays}
                  onChange={(e) => setNewType({ ...newType, allowedDays: parseInt(e.target.value) || 0 })}
                  className="col-span-3"
                  placeholder="30"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="color" className="text-right">
                  Color
                </Label>
                <Select value={newType.color} onValueChange={(value) => setNewType({ ...newType, color: value })}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {colorOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div className="flex items-center gap-2">
                          <div className={`w-4 h-4 rounded ${option.value}`}></div>
                          {option.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddType}>Add Type</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Types</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leaveTypes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Types</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leaveTypes.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Days</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leaveTypes.reduce((sum, type) => sum + type.allowedDays, 0)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Days</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {leaveTypes.length > 0 ? Math.round(leaveTypes.reduce((sum, type) => sum + type.allowedDays, 0) / leaveTypes.length) : 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leave Types Table */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Types</CardTitle>
          <CardDescription>Manage all leave types configured in the system</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Label</TableHead>
                <TableHead>Days Allowed</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaveTypes.map((type) => (
                <TableRow key={type.id}>
                  <TableCell className="font-medium">{type.label}</TableCell>
                  <TableCell>{type.allowedDays} days</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded ${type.color}`}></div>
                      <span className="text-sm text-muted-foreground">
                        {colorOptions.find(c => c.value === type.color)?.label}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditType(type)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteType(type.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingType} onOpenChange={() => setEditingType(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Leave Type</DialogTitle>
            <DialogDescription>
              Update the leave type configuration.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-label" className="text-right">
                Label
              </Label>
              <Input
                id="edit-label"
                value={newType.label}
                onChange={(e) => setNewType({ ...newType, label: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-days" className="text-right">
                Days Allowed
              </Label>
              <Input
                id="edit-days"
                type="number"
                value={newType.allowedDays}
                onChange={(e) => setNewType({ ...newType, allowedDays: parseInt(e.target.value) || 0 })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-color" className="text-right">
                Color
              </Label>
              <Select value={newType.color} onValueChange={(value) => setNewType({ ...newType, color: value })}>
                <SelectTrigger className="col-span-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded ${option.value}`}></div>
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpdateType}>Update Type</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
