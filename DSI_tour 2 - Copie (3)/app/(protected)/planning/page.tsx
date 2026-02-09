"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, Plus, Clock, MapPin, User, Users } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { api, type Employee } from "@/lib/api"

interface PlanningShift {
  id: string
  employeeId?: string
  employeeName?: string
  date: string
  startTime: string
  endTime: string
  type: "morning" | "afternoon" | "evening" | "night" | "full"
  location: string
  status: "scheduled" | "pending" | "confirmed" | "cancelled"
  notes?: string
}

const shiftTypes = {
  morning: { label: "Matin (08:00 - 12:00)", hours: "08:00 - 12:00" },
  afternoon: { label: "Après-midi (12:00 - 17:00)", hours: "12:00 - 17:00" },
  evening: { label: "Soirée (17:00 - 22:00)", hours: "17:00 - 22:00" },
  night: { label: "Nuit (22:00 - 08:00)", hours: "22:00 - 08:00" },
  full: { label: "Journée complète (08:00 - 17:00)", hours: "08:00 - 17:00" },
}

// Mock data pour les plannings
const mockPlannings: PlanningShift[] = [
  {
    id: "1",
    date: new Date(2026, 0, 20).toISOString(),
    startTime: "08:00",
    endTime: "12:00",
    type: "morning",
    location: "Siège principal",
    status: "confirmed",
  },
  {
    id: "2",
    date: new Date(2026, 0, 21).toISOString(),
    startTime: "12:00",
    endTime: "17:00",
    type: "afternoon",
    location: "Siège principal",
    status: "confirmed",
  },
  {
    id: "3",
    date: new Date(2026, 0, 22).toISOString(),
    startTime: "08:00",
    endTime: "17:00",
    type: "full",
    location: "Siège principal",
    status: "scheduled",
  },
]

export default function PlanningPage() {
  const { user } = useAuth()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [plannings, setPlannings] = useState<PlanningShift[]>(mockPlannings)
  const [newShift, setNewShift] = useState<Partial<PlanningShift>>({
    type: "morning",
    location: "Siège principal",
  })
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Load employees
  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const res = await api.employees.getEmployees()
        if (!mounted) return
        setEmployees(res.data)
      } catch (err) {
        console.error(err)
        setLoadError("Impossible de charger les employés")
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  // Get current employee data
  const currentEmployee = employees.find(emp => emp.email === user?.email) || employees[0] || ({} as Employee)

  // Determine if user is a manager (manager role or director function)
  const isManager = user?.role === "manager" || currentEmployee?.functionLabel === "Directeur"
  const isEmployeeView = user?.role === "employee"

  // Get team members for manager view
  const teamMembers = useMemo(() => {
    if (!isManager) return []
    return employees.filter(emp => emp.serviceId === currentEmployee.serviceId)
  }, [isManager, employees, currentEmployee.serviceId])

  // Generate team plannings for manager view
  const teamPlannings = useMemo(() => {
    if (!isManager) return []

    const teamPlanningData: PlanningShift[] = []
    teamMembers.forEach((member) => {
      // Create some mock plannings for each team member
      const memberPlannings = [
        {
          id: `team-${member.id}-1`,
          employeeId: member.id,
          employeeName: `${member.firstName} ${member.lastName}`,
          date: new Date(2026, 0, 20).toISOString(),
          startTime: "08:00",
          endTime: "17:00",
          type: "full" as const,
          location: "Siège principal",
          status: "confirmed" as const,
        },
        {
          id: `team-${member.id}-2`,
          employeeId: member.id,
          employeeName: `${member.firstName} ${member.lastName}`,
          date: new Date(2026, 0, 21).toISOString(),
          startTime: "08:00",
          endTime: "17:00",
          type: "full" as const,
          location: "Siège principal",
          status: "scheduled" as const,
        },
        {
          id: `team-${member.id}-3`,
          employeeId: member.id,
          employeeName: `${member.firstName} ${member.lastName}`,
          date: new Date(2026, 0, 22).toISOString(),
          startTime: "12:00",
          endTime: "17:00",
          type: "afternoon" as const,
          location: "Siège principal",
          status: "pending" as const,
        },
      ]
      teamPlanningData.push(...memberPlannings)
    })
    return teamPlanningData
  }, [isManager, teamMembers])

  // Determine which plannings to show based on user role
  const currentPlannings = useMemo(() => {
    if (isManager) return teamPlannings
    return plannings
  }, [isManager, teamPlannings, plannings])

  // Filtrer les plannings du mois actuel
  const monthPlannings = useMemo(() => {
    return currentPlannings.filter((p) => {
      const planningDate = new Date(p.date)
      return (
        planningDate.getMonth() === selectedDate.getMonth() &&
        planningDate.getFullYear() === selectedDate.getFullYear()
      )
    })
  }, [currentPlannings, selectedDate])

  // Grouper par employé pour les managers, par date pour les employés
  const groupedPlannings = useMemo(() => {
    const grouped: { [key: string]: PlanningShift[] } = {}
    if (isManager) {
      // Grouper par employé
      monthPlannings.forEach((p) => {
        const employeeKey = p.employeeName || "Employé inconnu"
        if (!grouped[employeeKey]) {
          grouped[employeeKey] = []
        }
        grouped[employeeKey].push(p)
      })
    } else {
      // Grouper par date
      monthPlannings.forEach((p) => {
        const date = new Date(p.date).toISOString().split('T')[0]
        if (!grouped[date]) {
          grouped[date] = []
        }
        grouped[date].push(p)
      })
    }
    return grouped
  }, [monthPlannings, isManager])

  const handleAddShift = () => {
    if (newShift.date && newShift.type) {
      const shift: PlanningShift = {
        id: String(plannings.length + 1),
        date: new Date(newShift.date as string).toISOString(),
        startTime:
          newShift.startTime ||
          (shiftTypes[newShift.type as keyof typeof shiftTypes].hours.split(" - ")[0] || "08:00"),
        endTime:
          newShift.endTime ||
          (shiftTypes[newShift.type as keyof typeof shiftTypes].hours.split(" - ")[1] || "17:00"),
        type: newShift.type as PlanningShift["type"],
        location: newShift.location || "Siège principal",
        status: "pending",
        notes: newShift.notes,
      }
      setPlannings([...plannings, shift])
      setNewShift({ type: "morning", location: "Siège principal" })
      setIsDialogOpen(false)
    }
  }

  const handleDeleteShift = (id: string) => {
    setPlannings(plannings.filter((p) => p.id !== id))
  }

  const statusConfig = {
    pending: { label: "En attente", color: "bg-yellow-100 text-yellow-800" },
    confirmed: { label: "Confirmé", color: "bg-green-100 text-green-800" },
    scheduled: { label: "Programmé", color: "bg-blue-100 text-blue-800" },
    cancelled: { label: "Annulé", color: "bg-red-100 text-red-800" },
  }

  const totalHours = useMemo(() => {
    return monthPlannings.reduce((acc, p) => {
      const [startHour] = p.startTime.split(":").map(Number)
      const [endHour] = p.endTime.split(":").map(Number)
      return acc + (endHour - startHour)
    }, 0)
  }, [monthPlannings])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isManager ? "Planning de l'Équipe" : "Mon Planning"}
          </h1>
          <p className="text-muted-foreground">
            {isManager ? "Consultez le planning de votre équipe" : "Gérez votre planning de travail"}
          </p>
        </div>
        {!isManager && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Ajouter un horaire
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Ajouter un nouvel horaire</DialogTitle>
                <DialogDescription>Créez un nouveau créneau dans votre planning</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="shift-date">Date</Label>
                  <Input
                    id="shift-date"
                    type="date"
                    value={newShift.date ? new Date(newShift.date).toISOString().split("T")[0] : ""}
                    onChange={(e) => setNewShift({ ...newShift, date: new Date(e.target.value).toISOString() })}
                  />
                </div>

                <div>
                  <Label htmlFor="shift-type">Type de quart</Label>
                  <Select value={newShift.type as string} onValueChange={(type) => setNewShift({ ...newShift, type: type as PlanningShift["type"] })}>
                    <SelectTrigger id="shift-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(shiftTypes).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="start-time">Heure de début</Label>
                    <Input
                      id="start-time"
                      type="time"
                      value={newShift.startTime || "08:00"}
                      onChange={(e) => setNewShift({ ...newShift, startTime: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="end-time">Heure de fin</Label>
                    <Input
                      id="end-time"
                      type="time"
                      value={newShift.endTime || "17:00"}
                      onChange={(e) => setNewShift({ ...newShift, endTime: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location">Lieu de travail</Label>
                  <Input
                    id="location"
                    placeholder="Ex: Siège principal"
                    value={newShift.location || ""}
                    onChange={(e) => setNewShift({ ...newShift, location: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes (optionnel)</Label>
                  <Input
                    id="notes"
                    placeholder="Ajouter une note..."
                    value={newShift.notes || ""}
                    onChange={(e) => setNewShift({ ...newShift, notes: e.target.value })}
                  />
                </div>

                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="flex-1">
                    Annuler
                  </Button>
                  <Button onClick={handleAddShift} className="flex-1">
                    Ajouter
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total horaires</CardDescription>
            <CardTitle className="text-3xl">{monthPlannings.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Heures prévues</CardDescription>
            <CardTitle className="text-3xl">{totalHours}h</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>En attente de confirmation</CardDescription>
            <CardTitle className="text-3xl">
              {monthPlannings.filter((p) => p.status === "pending").length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Calendrier</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => setSelectedDate(date || new Date())}
              className="rounded-md border"
            />
          </div>
        </CardContent>
      </Card>

      {/* Plannings List */}
      <div className="space-y-6">
        {Object.entries(groupedPlannings).length === 0 ? (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {isManager
                ? "Aucun horaire prévu pour ce mois dans votre équipe."
                : "Aucun horaire prévu pour ce mois. Créez votre premier horaire!"
              }
            </AlertDescription>
          </Alert>
        ) : (
          Object.entries(groupedPlannings)
            .sort(([keyA, shiftsA], [keyB, shiftsB]) => {
              if (isManager) {
                // Sort by employee name alphabetically
                return keyA.localeCompare(keyB)
              } else {
                // Sort by date
                return new Date(keyA).getTime() - new Date(keyB).getTime()
              }
            })
            .map(([key, shifts]) => (
              <div key={key}>
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  {isManager ? (
                    <>
                      <User className="h-5 w-5" />
                      {key}
                    </>
                  ) : (
                    key
                  )}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {shifts
                    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                    .map((shift) => (
                      <Card key={shift.id} className="flex flex-col">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <CardTitle className="text-base">{shiftTypes[shift.type].label}</CardTitle>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                                <Clock className="h-3 w-3" />
                                {shift.startTime} - {shift.endTime}
                              </div>
                              {!isManager && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {new Date(shift.date).toLocaleDateString('fr-FR')}
                                </div>
                              )}
                            </div>
                            <Badge className={statusConfig[shift.status].color}>
                              {statusConfig[shift.status].label}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3 flex-1">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{shift.location}</span>
                          </div>
                          {shift.notes && (
                            <div className="p-2 rounded-md bg-muted text-sm">
                              <p className="text-muted-foreground italic">{shift.notes}</p>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="flex-1"
                              onClick={() => handleDeleteShift(shift.id)}
                            >
                              Supprimer
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            ))
        )}
      </div>
    </div>
  )
}
