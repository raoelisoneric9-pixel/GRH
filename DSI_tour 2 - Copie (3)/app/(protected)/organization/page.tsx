"use client"

import type React from "react"

import { useState } from "react"
import {
  Building2,
  Users,
  ChevronRight,
  ChevronDown,
  Plus,
  Edit,
  Trash2,
  MoreHorizontal,
  Briefcase,
  Send,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { api, getServicesByDirection, getFunctionsByService, type Direction, type Service, type Function } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

type EntityType = "direction" | "service" | "function"

interface FormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: EntityType
  editData?: Direction | Service | Function | null
  parentId?: string
}

function FormDialog({ open, onOpenChange, type, editData, parentId }: FormDialogProps) {
  const [name, setName] = useState(editData?.name || "")
  const [code, setCode] = useState(editData?.code || "")
  const [description, setDescription] = useState((editData as Direction)?.description || "")
  const [selectedParentId, setSelectedParentId] = useState(parentId || "")

  const [directions, setDirections] = useState<Direction[]>([])
  const [services, setServices] = useState<Service[]>([])

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [dirs, svcs] = await Promise.all([api.organization.getDirections(), api.organization.getServices()])
        if (!mounted) return
        setDirections(dirs)
        setServices(svcs)
      } catch (err) {
        console.error(err)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const isEditing = !!editData
  const title = isEditing ? `Modifier ${type === "direction" ? "la direction" : type === "service" ? "le service" : "la fonction"}` : `Ajouter une nouvelle ${type === "direction" ? "direction" : type === "service" ? "service" : "fonction"}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (isEditing) {
        if (type === "direction" && editData?.id) {
          await api.organization.updateDirection(editData.id, { name, code, description })
        } else if (type === "service" && editData?.id) {
          await api.organization.updateService(editData.id, { name, code, directionId: selectedParentId || (editData as Service).directionId })
        } else if (type === "function" && editData?.id) {
          await api.organization.updateFunction(editData.id, { name, code, serviceId: selectedParentId || (editData as Function).serviceId })
        }
        toast.success(`${type} updated`, {
          description: `The ${type} has been updated successfully.`,
        })
      } else {
        if (type === "direction") {
          await api.organization.createDirection({ name, code, description })
        } else if (type === "service") {
          await api.organization.createService({ name, code, directionId: selectedParentId })
        } else if (type === "function") {
          await api.organization.createFunction({ name, code, serviceId: selectedParentId })
        }
        toast.success(`${type} created`, {
          description: `The ${type} has been created successfully.`,
        })
      }
    } catch (err) {
      console.error(err)
      toast.error(`Failed to ${isEditing ? 'update' : 'create'} ${type}`)
    }

    // Reset form
    setName("")
    setCode("")
    setDescription("")
    setSelectedParentId("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="capitalize">{title}</DialogTitle>
          <DialogDescription>
            {isEditing ? `Mettez à jour les détails ${type === "direction" ? "de la direction" : type === "service" ? "du service" : "de la fonction"} ci-dessous.` : `Remplissez les détails pour la nouvelle ${type === "direction" ? "direction" : type === "service" ? "service" : "fonction"}.`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`${type} name`}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="code">Code *</Label>
            <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABC" required />
          </div>
          {type === "direction" && (
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brève description..."
              />
            </div>
          )}
          {type === "service" && !isEditing && (
            <div className="space-y-2">
              <Label>Parent Direction</Label>
              <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select direction" />
                </SelectTrigger>
                <SelectContent>
                  {directions.map((dir) => (
                    <SelectItem key={dir.id} value={dir.id}>
                      {dir.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {type === "function" && !isEditing && (
            <div className="space-y-2">
              <Label>Service parent</Label>
              <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un service" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((srv) => (
                    <SelectItem key={srv.id} value={srv.id}>
                      {srv.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{isEditing ? "Update" : "Create"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface TreeNodeProps {
  direction: Direction
  onEdit: (type: EntityType, data: Direction | Service | Function) => void
  onDelete: (type: EntityType, id: string, name: string) => void
  onAddChild: (type: EntityType, parentId: string) => void
}

function DirectionNode({ direction, onEdit, onDelete, onAddChild }: TreeNodeProps) {
  const [isOpen, setIsOpen] = useState(true)
  const services = getServicesByDirection(direction.id)
  const employeeCount = employees.filter((e) => e.directionId === direction.id).length

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-1">
      <div className="flex items-center gap-2 p-3 rounded-lg hover:bg-accent/50 transition-colors group">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
            <Building2 className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium truncate">{direction.name}</span>
              <Badge variant="outline" className="font-mono text-xs shrink-0">
                {direction.code}
              </Badge>
            </div>
            {direction.description && <p className="text-xs text-muted-foreground truncate">{direction.description}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="gap-1">
              <Users className="h-3 w-3" />
              {employeeCount}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onAddChild("service", direction.id)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter un service
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit("direction", direction)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Modifier
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => onDelete("direction", direction.id, direction.name)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Supprimer
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <CollapsibleContent className="pl-10 space-y-1">
        {services.map((service) => (
          <ServiceNode key={service.id} service={service} onEdit={onEdit} onDelete={onDelete} onAddChild={onAddChild} />
        ))}
        {services.length === 0 && <div className="py-2 px-3 text-sm text-muted-foreground italic">No services</div>}
      </CollapsibleContent>
    </Collapsible>
  )
}

interface ServiceNodeProps {
  service: Service
  onEdit: (type: EntityType, data: Direction | Service | Function) => void
  onDelete: (type: EntityType, id: string, name: string) => void
  onAddChild: (type: EntityType, parentId: string) => void
}

function ServiceNode({ service, onEdit, onDelete, onAddChild }: ServiceNodeProps) {
  const [isOpen, setIsOpen] = useState(false)
  const functions = getFunctionsByService(service.id)
  const employees = getEmployeesByService(service.id)

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="space-y-1">
      <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent/50 transition-colors group">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0">
            {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="h-7 w-7 rounded-md bg-secondary flex items-center justify-center shrink-0">
            <Briefcase className="h-3.5 w-3.5 text-secondary-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium truncate">{service.name}</span>
              <Badge variant="outline" className="font-mono text-xs shrink-0">
                {service.code}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary" className="gap-1 text-xs">
              <Users className="h-3 w-3" />
              {employees.length}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onAddChild("function", service.id)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Function
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit("service", service)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => onDelete("service", service.id, service.name)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <CollapsibleContent className="pl-10 space-y-1">
        {functions.map((fn) => (
          <FunctionNode key={fn.id} function_={fn} onEdit={onEdit} onDelete={onDelete} />
        ))}
        {functions.length === 0 && <div className="py-1.5 px-3 text-sm text-muted-foreground italic">No functions</div>}
      </CollapsibleContent>
    </Collapsible>
  )
}

interface FunctionNodeProps {
  function_: Function
  onEdit: (type: EntityType, data: Direction | Service | Function) => void
  onDelete: (type: EntityType, id: string, name: string) => void
}

function FunctionNode({ function_, onEdit, onDelete }: FunctionNodeProps) {
  const employees = employeesState.filter((e) => e.functionId === function_.id)

  return (
    <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent/50 transition-colors group">
      <div className="h-6 w-6 shrink-0" />

      <div className="flex items-center gap-2 flex-1 min-w-0">
        <div className="h-6 w-6 rounded-md bg-muted flex items-center justify-center shrink-0">
          <Users className="h-3 w-3 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm truncate">{function_.name}</span>
            <Badge variant="outline" className="font-mono text-xs shrink-0">
              {function_.code}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="secondary" className="gap-1 text-xs">
            <Users className="h-3 w-3" />
            {employees.length}
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit("function", function_)}>
                <Edit className="mr-2 h-4 w-4" />
                Modifier
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => onDelete("function", function_.id, function_.name)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}

// Employee view component
function EmployeeOrganizationView() {
  const { user } = useAuth()
  const [showRequestDialog, setShowRequestDialog] = useState(false)
  const [requestReason, setRequestReason] = useState("")
  const [selectedService, setSelectedService] = useState("")

  // Get current employee
  const employee = employeesState.find(emp => emp.email === user?.email) || employeesState[0] || ({} as any)

  // Get current direction and service
  const currentDirection = mockDirections.find(d => d.id === employee.directionId)
  const currentService = mockServices.find(s => s.id === employee.serviceId)
  const currentFunction = mockFunctions.find(f => f.id === employee.functionId)

  // Mock transfer requests for display
  const mockTransferRequests = [
    {
      id: "1",
      fromService: currentService?.name || "",
      toService: "IT Department",
      status: "pending" as const,
      date: "2025-01-10",
      reason: "Career development"
    },
    {
      id: "2",
      fromService: currentService?.name || "",
      toService: "HR Department",
      status: "approved" as const,
      date: "2024-12-15",
      reason: "Internal transfer"
    }
  ]

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success("Transfer request submitted", {
      description: "Your request has been sent to your manager for review."
    })
    setShowRequestDialog(false)
    setRequestReason("")
    setSelectedService("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mes informations d'organisation</h1>
        <p className="text-muted-foreground">Voir votre poste actuel et demander un transfert de service</p>
      </div>

      {/* Current Position */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Direction</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold">{currentDirection?.name || "N/A"}</p>
                <p className="text-xs text-muted-foreground">{currentDirection?.code || ""}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Service</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                <Briefcase className="h-5 w-5 text-secondary-foreground" />
              </div>
              <div>
                <p className="font-semibold">{currentService?.name || "N/A"}</p>
                <p className="text-xs text-muted-foreground">{currentService?.code || ""}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Function</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">{currentFunction?.name || "N/A"}</p>
                <p className="text-xs text-muted-foreground">{currentFunction?.code || ""}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Members */}
      <Card>
        <CardHeader>
          <CardTitle>Votre équipe de service</CardTitle>
          <CardDescription>Collègues dans {currentService?.name || "votre service"}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {employeesState
              .filter(e => e.serviceId === employee.serviceId && e.id !== employee.id)
              .slice(0, 6)
              .map((colleague) => (
                <div key={colleague.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {colleague.firstName[0]}{colleague.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{colleague.firstName} {colleague.lastName}</p>
                      <p className="text-xs text-muted-foreground">{colleague.functionLabel}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{colleague.status}</Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Transfer Request Section */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Service Transfer</CardTitle>
            <CardDescription>Request a transfer to another service</CardDescription>
          </div>
          <Button onClick={() => setShowRequestDialog(true)}>
            <Send className="mr-2 h-4 w-4" />
            Request Transfer
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockTransferRequests.map((request) => (
              <div key={request.id} className="flex items-start gap-4 p-3 border rounded-lg">
                <div className={`p-2 rounded-lg ${
                  request.status === "approved" ? "bg-green-100" :
                  request.status === "pending" ? "bg-yellow-100" :
                  "bg-red-100"
                }`}>
                  {request.status === "approved" ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : request.status === "pending" ? (
                    <Clock className="h-4 w-4 text-yellow-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">
                    {request.fromService} → {request.toService}
                  </p>
                  <p className="text-xs text-muted-foreground">{request.reason}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(request.date).toLocaleDateString()}
                  </p>
                </div>
                <Badge variant={
                  request.status === "approved" ? "default" :
                  request.status === "pending" ? "secondary" :
                  "destructive"
                }>
                  {request.status}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Transfer Request Dialog */}
      <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Demander un transfert de service</DialogTitle>
            <DialogDescription>
              Soumettre une demande de transfert vers un autre service. Votre manager examinera et approuvera ou rejettera votre demande.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="service">Target Service *</Label>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger id="service">
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  {mockServices
                    .filter(s => s.id !== employee.serviceId)
                    .map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        {service.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason *</Label>
              <Textarea
                id="reason"
                value={requestReason}
                onChange={(e) => setRequestReason(e.target.value)}
                placeholder="Please explain why you're requesting this transfer..."
                required
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowRequestDialog(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!selectedService || !requestReason}>
                <Send className="mr-2 h-4 w-4" />
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Manager view component
function ManagerOrganizationView() {
  const [assignmentRequests, setAssignmentRequests] = useState([
    {
      id: "1",
      employeeName: "Marie Claire RASOANAIVO",
      currentService: "Service Comptabilité",
      requestedService: "Service Formation",
      reason: "Développement professionnel",
      status: "pending" as const,
      date: "2025-01-15"
    },
    {
      id: "2",
      employeeName: "Nadia RAZAFINDRAKOTO",
      currentService: "Service Développement",
      requestedService: "Service Comptabilité",
      reason: "Changement de carrière",
      status: "pending" as const,
      date: "2025-01-12"
    }
  ] as {
    id: string
    employeeName: string
    currentService: string
    requestedService: string
    reason: string
    status: "pending" | "approved" | "rejected"
    date: string
  }[])

  const handleApprove = (requestId: string) => {
    setAssignmentRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'approved' as const } : req
      )
    )
    toast.success("Demande approuvée", {
      description: "La demande d'affectation a été approuvée."
    })
  }

  const handleReject = (requestId: string) => {
    setAssignmentRequests(prev =>
      prev.map(req =>
        req.id === requestId ? { ...req, status: 'rejected' as const } : req
      )
    )
    toast.success("Demande rejetée", {
      description: "La demande d'affectation a été rejetée."
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Gestion des affectations</h1>
        <p className="text-muted-foreground">Traitez les demandes d'affectation de votre équipe</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Demandes en attente</CardDescription>
            <CardTitle className="text-3xl">{assignmentRequests.filter(r => r.status === 'pending').length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Demandes approuvées</CardDescription>
            <CardTitle className="text-3xl">{assignmentRequests.filter(r => r.status === 'approved').length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Demandes rejetées</CardDescription>
            <CardTitle className="text-3xl">{assignmentRequests.filter(r => r.status === 'rejected').length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Assignment Requests */}
      <Card>
        <CardHeader>
          <CardTitle>Demandes d'Affectation</CardTitle>
          <CardDescription>
            {assignmentRequests.filter(r => r.status === 'pending').length} demande{assignmentRequests.filter(r => r.status === 'pending').length !== 1 ? 's' : ''} en attente de validation
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assignmentRequests.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Aucune demande d'affectation</p>
            </div>
          ) : (
            <div className="space-y-4">
              {assignmentRequests.map((request) => (
                <div key={request.id} className="border rounded-lg p-4">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {request.employeeName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium truncate">{request.employeeName}</h3>
                        <Badge variant={
                          request.status === "approved" ? "default" :
                          request.status === "pending" ? "secondary" :
                          "destructive"
                        }>
                          {request.status === "approved" ? "Approuvé" :
                           request.status === "pending" ? "En attente" :
                           "Rejeté"}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground mb-3">
                        <div>
                          <span className="font-medium">Service actuel:</span> {request.currentService}
                        </div>
                        <div>
                          <span className="font-medium">Service demandé:</span> {request.requestedService}
                        </div>
                        <div>
                          <span className="font-medium">Motif:</span> {request.reason}
                        </div>
                        <div>
                          <span className="font-medium">Date:</span> {new Date(request.date).toLocaleDateString('fr-FR')}
                        </div>
                      </div>

                      {request.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(request.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approuver
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(request.id)}
                          >
                            <XCircle className="mr-2 h-4 w-4" />
                            Rejeter
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default function OrganizationPage() {
  const { user, isAdmin, isManager } = useAuth()

  // Employee view
  if (user?.role === "employee") {
    return <EmployeeOrganizationView />
  }

  // Manager view
  if (isManager && !isAdmin) {
    return <ManagerOrganizationView />
  }

  // Admin view
  const [formDialog, setFormDialog] = useState<{
    open: boolean
    type: EntityType
    editData?: Direction | Service | Function | null
    parentId?: string
  }>({ open: false, type: "direction" })

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    type: EntityType
    id: string
    name: string
  }>({ open: false, type: "direction", id: "", name: "" })

  const [directions, setDirections] = useState<Direction[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [functions, setFunctions] = useState<Service[]>([])
  const [employeesState, setEmployeesState] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const [dirs, svcs, funcs, empRes] = await Promise.all([
          api.organization.getDirections(),
          api.organization.getServices(),
          api.organization.getAllFunctions(),
          api.employees.getEmployees(),
        ])
        if (!mounted) return
        setDirections(dirs)
        setServices(svcs)
        setFunctions(funcs)
        setEmployeesState(empRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  // Calculate totals
  const totalDirections = directions.length
  const totalServices = services.length
  const totalFunctions = functions.length

  const handleEdit = (type: EntityType, data: Direction | Service | Function) => {
    setFormDialog({ open: true, type, editData: data })
  }

  const handleDelete = (type: EntityType, id: string, name: string) => {
    setDeleteDialog({ open: true, type, id, name })
  }

  const handleAddChild = (type: EntityType, parentId: string) => {
    setFormDialog({ open: true, type, parentId })
  }

  const confirmDelete = () => {
    toast.success(`${deleteDialog.type} deleted`, {
      description: `"${deleteDialog.name}" has been removed.`,
    })
    setDeleteDialog({ ...deleteDialog, open: false })
  }



  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Organization</h1>
          <p className="text-muted-foreground">Manage organizational structure: Directions, Services, and Functions</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setFormDialog({ open: true, type: "direction" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add Direction
          </Button>
          <Button variant="outline" onClick={() => setFormDialog({ open: true, type: "service" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add Service
          </Button>
          <Button variant="outline" onClick={() => setFormDialog({ open: true, type: "function" })}>
            <Plus className="mr-2 h-4 w-4" />
            Add Function
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Directions</CardDescription>
            <CardTitle className="text-3xl">{totalDirections}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Services</CardDescription>
            <CardTitle className="text-3xl">{totalServices}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Functions</CardDescription>
            <CardTitle className="text-3xl">{totalFunctions}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Tree View */}
      <Card>
        <CardHeader>
          <CardTitle>Organization Structure</CardTitle>
          <CardDescription>Interactive tree view of Directions → Services → Functions</CardDescription>
        </CardHeader>
        <CardContent className="p-2 sm:p-4">
          <div className="space-y-1">
            {mockDirections.map((direction) => (
              <DirectionNode
                key={direction.id}
                direction={direction}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAddChild={handleAddChild}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <FormDialog
        open={formDialog.open}
        onOpenChange={(open) => setFormDialog({ ...formDialog, open })}
        type={formDialog.type}
        editData={formDialog.editData}
        parentId={formDialog.parentId}
      />

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteDialog.type}</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteDialog.name}"? This action cannot be undone.
              {deleteDialog.type === "direction" && " All associated services and functions will also be deleted."}
              {deleteDialog.type === "service" && " All associated functions will also be deleted."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
