"use client"

import type React from "react"

import { useState, useMemo, useEffect } from "react"
import {
  Stethoscope,
  Plus,
  Search,
  Filter,
  Pill,
  Calendar,
  User,
  Package,
  AlertTriangle,
  Trash2,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { api, getPrescriptionsByEmployee, getPrescriptionRequestsByEmployee, type Prescription, type PrescriptionRequest, type Employee } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

// Mock medication database for autocomplete
const initialMedicationDatabase = [
  { name: "Paracetamol 500mg", stock: 500, expiration: "2027-06-15" },
  { name: "Paracetamol 1000mg", stock: 300, expiration: "2027-08-20" },
  { name: "Ibuprofen 400mg", stock: 250, expiration: "2027-04-10" },
  { name: "Amoxicillin 500mg", stock: 180, expiration: "2026-12-30" },
  { name: "Vitamin C 1000mg", stock: 200, expiration: "2027-12-01" },
  { name: "Omeprazole 20mg", stock: 150, expiration: "2027-03-15" },
  { name: "Metformin 500mg", stock: 100, expiration: "2026-11-20" },
  { name: "Loratadine 10mg", stock: 80, expiration: "2027-09-01" },
]

interface MedicationLine {
  medication: string
  quantity: number
  dosage: string
}

function PrescriptionDialog({
  open,
  onOpenChange,
  prescription,
  medications,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  prescription?: Prescription | PrescriptionRequest | null
  medications: typeof initialMedicationDatabase
}) {
  const isViewing = !!prescription
  const isRequest = prescription && 'status' in prescription
  const [selectedEmployee, setSelectedEmployee] = useState(prescription?.employeeId || "")
  const [diagnosis, setDiagnosis] = useState(prescription?.diagnosis || "")
  const [prescriber, setPrescriber] = useState(prescription?.prescriber || "")
  const [medicationLines, setMedicationLines] = useState<MedicationLine[]>(
    prescription?.details.map((d) => ({
      medication: d.medication,
      quantity: d.quantity,
      dosage: d.dosage,
    })) || [{ medication: "", quantity: 1, dosage: "" }],
  )
  const [medicationSearch, setMedicationSearch] = useState("")

  const filteredMedications = medications.filter((m) =>
    m.name.toLowerCase().includes(medicationSearch.toLowerCase()),
  )

  const addMedicationLine = () => {
    setMedicationLines([...medicationLines, { medication: "", quantity: 1, dosage: "" }])
  }

  const removeMedicationLine = (index: number) => {
    setMedicationLines(medicationLines.filter((_, i) => i !== index))
  }

  const updateMedicationLine = (index: number, field: keyof MedicationLine, value: string | number) => {
    const newLines = [...medicationLines]
    newLines[index] = { ...newLines[index], [field]: value }
    setMedicationLines(newLines)
  }

  const getMedicationInfo = (name: string) => {
    return medications.find((m) => m.name === name)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success("Prescription created", {
      description: "The prescription has been saved successfully.",
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isViewing ? (isRequest ? "View Prescription Request" : "View Prescription") : "New Prescription"}
          </DialogTitle>
          <DialogDescription>
            {isViewing
              ? (isRequest ? "Prescription request details" : "Prescription details")
              : "Create a new medical prescription"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="employee">Employee *</Label>
              <Select value={selectedEmployee} onValueChange={setSelectedEmployee} disabled={isViewing}>
                <SelectTrigger id="employee">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id}>
                      {emp.lastName} {emp.firstName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                defaultValue={prescription?.date || new Date().toISOString().split("T")[0]}
                disabled={isViewing}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="diagnosis">Diagnosis *</Label>
              <Textarea
                id="diagnosis"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="Enter diagnosis..."
                rows={2}
                disabled={isViewing}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="prescriber">Prescriber *</Label>
              <Input
                id="prescriber"
                value={prescriber}
                onChange={(e) => setPrescriber(e.target.value)}
                placeholder="Dr. Name"
                disabled={isViewing}
              />
            </div>
          </div>

          {isViewing && isRequest && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Status</Label>
                <Badge
                  variant={
                    (prescription as PrescriptionRequest).status === "pending"
                      ? "default"
                      : (prescription as PrescriptionRequest).status === "approved"
                      ? "default"
                      : "destructive"
                  }
                >
                  {(prescription as PrescriptionRequest).status}
                </Badge>
              </div>
              <div className="space-y-2">
                <Label>Created At</Label>
                <p className="text-sm">{new Date((prescription as PrescriptionRequest).createdAt).toLocaleString()}</p>
              </div>
            </div>
          )}

          {isViewing && isRequest && ((prescription as PrescriptionRequest).managerOpinion || (prescription as PrescriptionRequest).managerComment) && (
            <div className="space-y-2">
              <Label>Manager Review</Label>
              <div className="p-3 rounded-lg border bg-muted/30">
                {(prescription as PrescriptionRequest).managerOpinion && (
                  <p className="text-sm font-medium">{(prescription as PrescriptionRequest).managerOpinion}</p>
                )}
                {(prescription as PrescriptionRequest).managerComment && (
                  <p className="text-sm text-muted-foreground mt-1">{(prescription as PrescriptionRequest).managerComment}</p>
                )}
              </div>
            </div>
          )}

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Medications</Label>
              {!isViewing && (
                <Button type="button" variant="outline" size="sm" onClick={addMedicationLine}>
                  <Plus className="mr-1 h-4 w-4" />
                  Add Line
                </Button>
              )}
            </div>

            {medicationLines.map((line, index) => {
              const medInfo = getMedicationInfo(line.medication)
              return (
                <div key={index} className="space-y-2 p-3 rounded-lg border bg-muted/30">
                  <div className="grid gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-5 space-y-1">
                      <Label className="text-xs">Medication</Label>
                      {isViewing ? (
                        <p className="text-sm font-medium">{line.medication}</p>
                      ) : (
                        <Select
                          value={line.medication}
                          onValueChange={(value) => updateMedicationLine(index, "medication", value)}
                        >
                          <SelectTrigger className="h-9">
                            <SelectValue placeholder="Search medication..." />
                          </SelectTrigger>
                          <SelectContent>
                            <div className="px-2 pb-2">
                              <Input
                                placeholder="Search..."
                                value={medicationSearch}
                                onChange={(e) => setMedicationSearch(e.target.value)}
                                className="h-8"
                              />
                            </div>
                            {filteredMedications.map((med) => (
                              <SelectItem key={med.name} value={med.name}>
                                <div className="flex items-center gap-2">
                                  <Pill className="h-3 w-3" />
                                  {med.name}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div className="sm:col-span-2 space-y-1">
                      <Label className="text-xs">Quantity</Label>
                      {isViewing ? (
                        <p className="text-sm font-medium">{line.quantity}</p>
                      ) : (
                        <Input
                          type="number"
                          min={1}
                          value={line.quantity}
                          onChange={(e) => updateMedicationLine(index, "quantity", Number.parseInt(e.target.value))}
                          className="h-9"
                        />
                      )}
                    </div>
                    <div className="sm:col-span-4 space-y-1">
                      <Label className="text-xs">Dosage</Label>
                      {isViewing ? (
                        <p className="text-sm font-medium">{line.dosage}</p>
                      ) : (
                        <Input
                          value={line.dosage}
                          onChange={(e) => updateMedicationLine(index, "dosage", e.target.value)}
                          placeholder="e.g., 2x daily"
                          className="h-9"
                        />
                      )}
                    </div>
                    {!isViewing && medicationLines.length > 1 && (
                      <div className="sm:col-span-1 flex items-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9"
                          onClick={() => removeMedicationLine(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  {medInfo && (
                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                      <span className="flex items-center gap-1">
                        <Package className="h-3 w-3" />
                        Stock: {medInfo.stock}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Expires: {new Date(medInfo.expiration).toLocaleDateString()}
                      </span>
                      {new Date(medInfo.expiration) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) && (
                        <Badge variant="destructive" className="text-xs h-5">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          Expiring Soon
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {isViewing ? "Close" : "Cancel"}
            </Button>
            {!isViewing && <Button type="submit">Create Prescription</Button>}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function AddMedicationDialog({
  open,
  onOpenChange,
  onAddMedication,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAddMedication: (medication: { name: string; stock: number; expiration: string }) => void
}) {
  const [name, setName] = useState("")
  const [stock, setStock] = useState(0)
  const [expiration, setExpiration] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (name && stock > 0 && expiration) {
      onAddMedication({ name, stock, expiration })
      setName("")
      setStock(0)
      setExpiration("")
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Medication</DialogTitle>
          <DialogDescription>
            Enter the details for the new medication to add to the inventory.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="medication-name">Medication Name *</Label>
            <Input
              id="medication-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Aspirin 100mg"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">Stock Quantity *</Label>
            <Input
              id="stock"
              type="number"
              min={1}
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              placeholder="Enter quantity"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="expiration">Expiration Date *</Label>
            <Input
              id="expiration"
              type="date"
              value={expiration}
              onChange={(e) => setExpiration(e.target.value)}
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Medication</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default function MedicalPage() {
  const { user, isAdmin } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [employeeFilter, setEmployeeFilter] = useState<string>("all")
  const [prescriptionRequests, setPrescriptionRequests] = useState<PrescriptionRequest[]>([])
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoadingMed, setIsLoadingMed] = useState(true)
  const [prescriptionDialog, setPrescriptionDialog] = useState<{
    open: boolean
    prescription: Prescription | PrescriptionRequest | null
  }>({ open: false, prescription: null })
  const [medications, setMedications] = useState(initialMedicationDatabase)
  const [addMedicationDialog, setAddMedicationDialog] = useState(false)

  const isEmployeeView = user?.role === "employee"
  const isManagerView = user?.role === "manager"

  const handleApprovePrescription = (requestId: string) => {
    setPrescriptionRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'approved' as const, managerOpinion: 'Approuvé', managerComment: 'Demande approuvée' } : req
      )
    )
    toast.success("Prescription request approved", {
      description: "The prescription request has been approved successfully.",
    })
  }

  const handleRejectPrescription = (requestId: string) => {
    setPrescriptionRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'rejected' as const, managerOpinion: 'Rejeté', managerComment: 'Demande rejetée' } : req
      )
    )
    toast.success("Prescription request rejected", {
      description: "The prescription request has been rejected.",
    })
  }

  const handleAddMedication = (newMedication: { name: string; stock: number; expiration: string }) => {
    setMedications(prev => [...prev, newMedication])
    toast.success("Medication added", {
      description: "The new medication has been added to the inventory.",
    })
  }

  // Filter prescriptions for employee view
  const employeePrescriptions = useMemo(() => {
    if (isEmployeeView) {
      return prescriptions.filter((p) => p.employeeName.toLowerCase().includes(user.name?.toLowerCase() || ""))
    }
    return prescriptions
  }, [isEmployeeView, user, prescriptions])

  // Filter prescription requests for manager view
  const basePrescriptionRequests = useMemo(() => {
    if (isManagerView) {
      return prescriptionRequests
    }
    if (isEmployeeView) {
      return prescriptionRequests.filter((pr) => pr.employeeName.toLowerCase().includes(user.name?.toLowerCase() || ""))
    }
    return []
  }, [isManagerView, isEmployeeView, user, prescriptionRequests])

  const filteredPrescriptions = useMemo(() => {
    let result = [...employeePrescriptions]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (p) =>
          p.employeeName.toLowerCase().includes(query) ||
          p.diagnosis.toLowerCase().includes(query) ||
          p.prescriber.toLowerCase().includes(query),
      )
    }

    if (!isEmployeeView && employeeFilter !== "all") {
      result = result.filter((p) => p.employeeId === employeeFilter)
    }

    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [searchQuery, employeeFilter, employeePrescriptions, isEmployeeView])

  const filteredPrescriptionRequests = useMemo(() => {
    let result = [...basePrescriptionRequests]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (pr) =>
          pr.employeeName.toLowerCase().includes(query) ||
          pr.diagnosis.toLowerCase().includes(query) ||
          (pr.prescriber && pr.prescriber.toLowerCase().includes(query)),
      )
    }

    if (isManagerView && employeeFilter !== "all") {
      result = result.filter((pr) => pr.employeeId === employeeFilter)
    }

    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }, [searchQuery, employeeFilter, basePrescriptionRequests, isManagerView])

  const totalMedications = employeePrescriptions.reduce((acc, p) => acc + p.details.length, 0)
  const lowStockMeds = medications.filter((m) => m.stock < 100).length

  // Load data
  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoadingMed(true)
      try {
        const [presRes, reqRes, empRes] = await Promise.all([
          api.medical.getPrescriptions(),
          api.medical.getPrescriptionRequests(),
          api.employees.getEmployees(),
        ])
        if (!mounted) return
        setPrescriptions(presRes.data)
        setPrescriptionRequests(reqRes.data)
        setEmployees(empRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoadingMed(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  // Get last prescription for employee view
  const lastPrescription = isEmployeeView && filteredPrescriptions.length > 0 ? filteredPrescriptions[0] : null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isManagerView ? "Medical Folders" : isEmployeeView ? "My Medical Records" : "Medical Records & Prescriptions"}
          </h1>
          <p className="text-muted-foreground">
            {isManagerView
              ? "Review prescription requests from your employees"
              : isEmployeeView
              ? "View your prescriptions and request new ones"
              : "Manage employee medical records and prescriptions"}
          </p>
        </div>
        {isEmployeeView && (
          <Button onClick={() => setPrescriptionDialog({ open: true, prescription: null })}>
            <Plus className="mr-2 h-4 w-4" />
            Request Prescription
          </Button>
        )}
      </div>

      {/* Last Prescription Card for Employee View */}
      {isEmployeeView && lastPrescription && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Latest Prescription</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="font-semibold">{new Date(lastPrescription.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Prescriber</p>
                <div className="flex items-center gap-2 font-semibold">
                  <User className="h-4 w-4" />
                  {lastPrescription.prescriber}
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Diagnosis</p>
              <p className="text-sm">{lastPrescription.diagnosis}</p>
            </div>
            <Separator />
            <div>
              <p className="text-xs text-muted-foreground mb-3">Medications</p>
              <div className="space-y-2">
                {lastPrescription.details.map((detail, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-background">
                    <div className="flex items-center gap-2">
                      <Pill className="h-4 w-4 text-muted-foreground" />
                      <div className="text-sm">
                        <p className="font-medium">{detail.medication}</p>
                        <p className="text-xs text-muted-foreground">{detail.dosage}</p>
                      </div>
                    </div>
                    <Badge variant="outline">Qty: {detail.quantity}</Badge>
                  </div>
                ))}
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setPrescriptionDialog({ open: true, prescription: lastPrescription })}
            >
              <Eye className="mr-2 h-4 w-4" />
              View Full Details
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {!isEmployeeView && (
        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Prescriptions</CardDescription>
              <CardTitle className="text-3xl">{employeePrescriptions.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Medications</CardDescription>
              <CardTitle className="text-3xl">{totalMedications}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Medication Types</CardDescription>
              <CardTitle className="text-3xl">{medications.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Low Stock Alerts</CardDescription>
              <CardTitle className="text-3xl text-warning">{lowStockMeds}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      {/* Prescriptions List or Prescription Requests List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>
              {isManagerView ? "Prescription Requests" : isEmployeeView ? "My Prescriptions" : "Prescriptions"}
            </CardTitle>
            {!isEmployeeView && (
              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={isManagerView ? "Search requests..." : "Search prescriptions..."}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 w-[200px]"
                  />
                </div>
                <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Employee" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Employees</SelectItem>
                    {employees.map((emp) => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.lastName} {emp.firstName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                {!isEmployeeView && <TableHead>Employee</TableHead>}
                <TableHead>Date</TableHead>
                <TableHead>Diagnosis</TableHead>
                <TableHead>Prescriber</TableHead>
                <TableHead>Médicament</TableHead>
                {isManagerView && <TableHead>Status</TableHead>}
                <TableHead className="w-[80px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isManagerView ? (
                filteredPrescriptionRequests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <Stethoscope className="h-8 w-8 text-muted-foreground/50" />
                        <p className="text-muted-foreground">No prescription requests found</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPrescriptionRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">
                              {request.employeeName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{request.employeeName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm">{new Date(request.date).toLocaleDateString()}</TableCell>
                      <TableCell className="text-sm max-w-[200px] truncate">{request.diagnosis}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <User className="h-3 w-3 text-muted-foreground" />
                          {request.prescriber}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {request.details.map((detail, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {detail.medication}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            request.status === "pending"
                              ? "default"
                              : request.status === "approved"
                              ? "default"
                              : "destructive"
                          }
                        >
                          {request.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {request.status === "pending" && (
                            <>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                onClick={() => handleApprovePrescription(request.id)}
                                title="Approuver"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => handleRejectPrescription(request.id)}
                                title="Refuser"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )
              ) : filteredPrescriptions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isEmployeeView ? 5 : 6} className="h-24 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Stethoscope className="h-8 w-8 text-muted-foreground/50" />
                      <p className="text-muted-foreground">
                        {isEmployeeView ? "No prescriptions yet" : "No prescriptions found"}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredPrescriptions.map((prescription) => (
                  <TableRow key={prescription.id}>
                    {!isEmployeeView && (
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">
                              {prescription.employeeName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")
                                .slice(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{prescription.employeeName}</span>
                        </div>
                      </TableCell>
                    )}
                    <TableCell className="text-sm">{new Date(prescription.date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{prescription.diagnosis}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <User className="h-3 w-3 text-muted-foreground" />
                        {prescription.prescriber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{prescription.details.length} items</Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setPrescriptionDialog({ open: true, prescription })}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Medication Stock - Only show for admins */}
      {!isEmployeeView && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Medication Stock</CardTitle>
                <CardDescription>Current inventory and expiration dates</CardDescription>
              </div>
              {isAdmin && (
                <Button onClick={() => setAddMedicationDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Medication
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {medications.map((med) => {
                const isLowStock = med.stock < 100
                const isExpiringSoon = new Date(med.expiration) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
                return (
                  <div key={med.name} className="p-3 rounded-lg border bg-card">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <Pill className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{med.name}</span>
                      </div>
                      {(isLowStock || isExpiringSoon) && <AlertTriangle className="h-4 w-4 text-warning shrink-0" />}
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                      <span className={isLowStock ? "text-warning font-medium" : ""}>
                        <Package className="inline h-3 w-3 mr-1" />
                        {med.stock} units
                      </span>
                      <span className={isExpiringSoon ? "text-destructive font-medium" : ""}>
                        <Calendar className="inline h-3 w-3 mr-1" />
                        {new Date(med.expiration).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <PrescriptionDialog
        open={prescriptionDialog.open}
        onOpenChange={(open) => setPrescriptionDialog({ ...prescriptionDialog, open })}
        prescription={prescriptionDialog.prescription}
        medications={medications}
      />

      <AddMedicationDialog
        open={addMedicationDialog}
        onOpenChange={setAddMedicationDialog}
        onAddMedication={handleAddMedication}
      />
    </div>
  )
}
