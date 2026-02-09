"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import {
  Search,
  Plus,
  Download,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  UserPlus,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api, getServicesByDirection, getEmployeesByService, getEmployeeById, type Employee } from "@/lib/api"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"

const ITEMS_PER_PAGE = 10

type SortField = "lastName" | "im" | "grade" | "directionLabel" | "status"
type SortOrder = "asc" | "desc"

export default function EmployeesPage() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [directionFilter, setDirectionFilter] = useState<string>("all")
  const [serviceFilter, setServiceFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [sortField, setSortField] = useState<SortField>("lastName")
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc")
  const [isLoading, setIsLoading] = useState(true)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newEmployee, setNewEmployee] = useState<Partial<Employee>>({})
  const [employees, setEmployees] = useState<Employee[]>([])
  const [services, setServices] = useState<any[]>([])
  const [directions, setDirections] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  // Load initial data
  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const [dirs, svcs, empRes] = await Promise.all([
          api.organization.getDirections(),
          api.organization.getServices(),
          api.employees.getEmployees(),
        ])

        if (!mounted) return

        const sv = svcs
        const ds = dirs

        // Map employees and derive labels where missing
        const mapped = empRes.data.map((emp: any) => {
          const svc = sv.find((s: any) => s.id === emp.serviceId)
          const dir = svc ? ds.find((d: any) => d.id === svc.directionId) : undefined
          return {
            ...emp,
            serviceLabel: emp.serviceLabel || svc?.name || svc?.code || "",
            directionId: emp.directionId || svc?.directionId || "",
            directionLabel: emp.directionLabel || dir?.code || dir?.name || "",
          }
        })

        setDirections(ds)
        setServices(sv)
        setEmployees(mapped)
      } catch (err) {
        console.error(err)
        setError("Impossible de charger les employés")
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  // Get current employee data
  const currentEmployee = employees.find(emp => emp.email === user?.email) || employees[0] || ({} as Employee)
  const isManager = user?.role === "manager" || currentEmployee?.functionLabel === "Directeur"

  // Get team members for manager view
  const teamMembers = useMemo(() => {
    if (!isManager) return []
    return employees.filter(emp => emp.serviceId === currentEmployee.serviceId)
  }, [isManager, employees, currentEmployee.serviceId])

  // Get available employees to add to team (not in current service)
  const availableEmployees = useMemo(() => {
    if (!isManager) return []
    return employees.filter(emp =>
      emp.serviceId !== currentEmployee.serviceId &&
      emp.status === "active"
    )
  }, [isManager, employees, currentEmployee.serviceId])

  const filteredServices = useMemo(() => {
    if (directionFilter === "all") return services
    return services.filter((s) => s.directionId === directionFilter)
  }, [directionFilter, services])

  const filteredEmployees = useMemo(() => {
    let result = [...employees]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (emp) =>
          (emp.lastName || "").toLowerCase().includes(query) ||
          (emp.firstName || "").toLowerCase().includes(query) ||
          (emp.im || "").toLowerCase().includes(query) ||
          (emp.cin || "").toLowerCase().includes(query) ||
          (emp.email || "").toLowerCase().includes(query) ||
          ((emp as any).serviceLabel || "").toLowerCase().includes(query) ||
          ((emp as any).functionLabel || "").toLowerCase().includes(query) ||
          ((emp.grade || "") as string).toLowerCase().includes(query),
      )
    }

    // Direction filter
    if (directionFilter !== "all") {
      result = result.filter((emp) => emp.directionId === directionFilter)
    }

    // Service filter
    if (serviceFilter !== "all") {
      result = result.filter((emp) => emp.serviceId === serviceFilter)
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((emp) => emp.status === statusFilter)
    }

    // Sort
    result.sort((a, b) => {
      let aValue: any = (a as any)[sortField]
      let bValue: any = (b as any)[sortField]

      if (typeof aValue === "string") aValue = aValue.toLowerCase()
      if (typeof bValue === "string") bValue = bValue.toLowerCase()

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1
      return 0
    })

    return result
  }, [employees, searchQuery, directionFilter, serviceFilter, statusFilter, sortField, sortOrder])

  const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE)
  const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortOrder("asc")
    }
  }

  const handleExportCSV = () => {
    toast.success("Export CSV lancé", {
      description: "Votre fichier sera prêt sous peu.",
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-success/10 text-success border-success/20">Actif</Badge>
      case "inactive":
        return <Badge variant="secondary">Inactif</Badge>
      case "on_leave":
        return <Badge className="bg-warning/10 text-warning border-warning/20">En congé</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName[0]}${lastName[0]}`.toUpperCase()
  }

  const handleAddToTeam = async () => {
    if (newEmployee.id) {
      try {
        setIsLoading(true)
        await api.employees.updateEmployee(newEmployee.id as string, { serviceId: currentEmployee.serviceId })
        // refresh employees
        const res = await api.employees.getEmployees()
        setEmployees(res.data)
        toast.success("Employé ajouté à l'équipe", {
          description: `${newEmployee.firstName} ${newEmployee.lastName} a été ajouté à votre équipe.`,
        })
      } catch (err) {
        console.error(err)
        toast.error("Erreur lors de l'ajout de l'employé à l'équipe")
      } finally {
        setIsAddDialogOpen(false)
        setNewEmployee({})
        setIsLoading(false)
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isManager ? "Mon équipe" : "Employés"}
          </h1>
          <p className="text-muted-foreground">
            {isManager ? "Gérez les membres de votre équipe" : "Gérez les enregistrements des employés"}
          </p>
        </div>
        <div className="flex gap-2">
          {!isManager && (
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="mr-2 h-4 w-4" />
              Exporter CSV
            </Button>
          )}
          {isManager ? (
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Ajouter à l'équipe
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Ajouter un employé à l'équipe</DialogTitle>
                  <DialogDescription>
                    Sélectionnez un employé à ajouter à votre équipe
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="employee-select">Employé</Label>
                    <Select
                      value={newEmployee.id || ""}
                      onValueChange={(value) => {
                        const employee = availableEmployees.find(emp => emp.id === value)
                        setNewEmployee(employee || {})
                      }}
                    >
                      <SelectTrigger id="employee-select">
                        <SelectValue placeholder="Sélectionner un employé" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableEmployees.map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>
                            {emp.lastName} {emp.firstName} - {emp.serviceLabel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {newEmployee.id && (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="font-medium">
                        {newEmployee.lastName} {newEmployee.firstName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {newEmployee.grade} - {newEmployee.serviceLabel}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="flex-1">
                      Annuler
                    </Button>
                    <Button onClick={handleAddToTeam} className="flex-1" disabled={!newEmployee.id}>
                      Ajouter
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          ) : (
            <Button asChild>
              <Link href="/employees/new">
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un employé
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher par nom, IM, CIN, email..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select
                value={directionFilter}
                onValueChange={(value) => {
                  setDirectionFilter(value)
                  setServiceFilter("all")
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Direction" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les directions</SelectItem>
                  {directions.map((dir) => (
                    <SelectItem key={dir.id} value={dir.id}>
                      {dir.code || dir.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={serviceFilter}
                onValueChange={(value) => {
                  setServiceFilter(value)
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les services</SelectItem>
                  {filteredServices.map((srv) => (
                    <SelectItem key={srv.id} value={srv.id}>
                      {srv.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value)
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="inactive">Inactif</SelectItem>
                  <SelectItem value="on_leave">En congé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[280px]">
                    <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("lastName")}>
                      Employee
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("im")}>
                      IM
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("grade")}>
                      Grade
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="-ml-3 h-8"
                      onClick={() => handleSort("directionLabel")}
                    >
                      Direction
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">Service</TableHead>
                  <TableHead>
                    <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => handleSort("status")}>
                      Status
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead className="w-[60px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-10 w-10 rounded-full" />
                          <div className="space-y-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-40" />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Skeleton className="h-4 w-12" />
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell className="hidden lg:table-cell">
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-6 w-16" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-8 w-8" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedEmployees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center">
                      <p className="text-muted-foreground">
                        {isManager ? "Aucun membre dans votre équipe" : "No employees found"}
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedEmployees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell>
                        <Link
                          href={`/employees/${employee.id}`}
                          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                        >
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={employee.profilePhoto || "/placeholder.svg"} />
                            <AvatarFallback className="bg-primary/10 text-primary text-sm">
                              {getInitials(employee.firstName, employee.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">
                              {employee.lastName} {employee.firstName}
                            </p>
                            <p className="text-sm text-muted-foreground">{employee.email}</p>
                          </div>
                        </Link>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{employee.im}</TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant="outline">{employee.grade}</Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        {employee.directionLabel.length > 25
                          ? `${employee.directionLabel.slice(0, 25)}...`
                          : employee.directionLabel}
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-sm">
                        {employee.serviceLabel.length > 20
                          ? `${employee.serviceLabel.slice(0, 20)}...`
                          : employee.serviceLabel}
                      </TableCell>
                      <TableCell>{getStatusBadge(employee.status)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Actions</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/employees/${employee.id}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Profile
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/employees/${employee.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredEmployees.length > 0 && (
            <div className="flex items-center justify-between border-t px-4 py-4">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                {Math.min(currentPage * ITEMS_PER_PAGE, filteredEmployees.length)} of {filteredEmployees.length}{" "}
                employees
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={page === currentPage ? "default" : "ghost"}
                      size="sm"
                      className="w-8"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
