"use client"

import { useState, useMemo } from "react"
import {
  Clock,
  Calendar,
  MapPin,
  Smartphone,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle,
  XCircle,
  AlertCircle,
  LogIn,
  LogOut,
  QrCode,
  Scan,
  MapPinned,
  Wifi,
  ShieldCheck,
  Loader2,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"
import {
  mockAttendance,
  mockEmployees,
  officeLocations,
  getCurrentPosition,
  parseOfficeQRToken,
  isWithinGeofence,
  findNearestOffice,
  getEmployeeById,
  getEmployeesByService,
  type AttendanceRecord,
} from "@/lib/mock-data"
import { QRCodeGenerator } from "@/components/qr-code-generator"
import { QRScanner } from "@/components/qr-scanner"



function getStatusBadge(status: string) {
  switch (status) {
    case "present":
      return (
        <Badge className="bg-success/10 text-success border-success/20 gap-1">
          <CheckCircle className="h-3 w-3" />
          Présent
        </Badge>
      )
    case "absent":
      return (
        <Badge className="bg-destructive/10 text-destructive border-destructive/20 gap-1">
          <XCircle className="h-3 w-3" />
          Absent
        </Badge>
      )
    case "late":
      return (
        <Badge className="bg-warning/10 text-warning border-warning/20 gap-1">
          <AlertCircle className="h-3 w-3" />
          En retard
        </Badge>
      )
    case "half_day":
      return (
        <Badge variant="secondary" className="gap-1">
          <Clock className="h-3 w-3" />
          Demi-journée
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

// Team Planning List for Managers
function TeamPlanningList({ onEmployeeClick }: { onEmployeeClick: (employeeId: string) => void }) {
  const { user } = useAuth()
  const currentEmployee = mockEmployees.find(emp => emp.email === user?.email) || mockEmployees[0]
  const teamMembers = getEmployeesByService(currentEmployee.serviceId)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5" />
          Planning de l'Équipe
        </CardTitle>
        <CardDescription>Cliquez sur un employé pour voir son planning personnel</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {teamMembers.map((employee) => (
            <Card
              key={employee.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onEmployeeClick(employee.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {employee.firstName[0]}{employee.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h4 className="font-medium">{employee.firstName} {employee.lastName}</h4>
                    <p className="text-sm text-muted-foreground">{employee.functionLabel}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{employee.im}</p>
                    <p className="text-xs text-muted-foreground">{employee.serviceLabel}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function TodayAttendanceCard({
  record,
  onCheckIn,
  onCheckOut,
  isProcessing,
}: {
  record: AttendanceRecord | undefined
  onCheckIn: () => void
  onCheckOut: () => void
  isProcessing: boolean
}) {
  const isCheckedIn = record?.entryTime && !record?.exitTime
  const isCheckedOut = record?.exitTime

  return (
    <Card className="border-2">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Pointage du Jour
        </CardTitle>
        <CardDescription>8 janvier 2026</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status indicator */}
        <div className="text-center py-4">
          {!record ? (
            <div className="space-y-2">
              <div className="h-16 w-16 mx-auto rounded-full bg-muted flex items-center justify-center">
                <XCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="font-medium">Non pointé</p>
              <p className="text-sm text-muted-foreground">Scannez votre QR code pour pointer</p>
            </div>
          ) : isCheckedOut ? (
            <div className="space-y-2">
              <div className="h-16 w-16 mx-auto rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-success" />
              </div>
              <p className="font-medium text-success">Journée terminée</p>
              <p className="text-sm text-muted-foreground">À demain!</p>
            </div>
          ) : isCheckedIn ? (
            <div className="space-y-2">
              <div className="h-16 w-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <p className="font-medium text-primary">En service</p>
              <p className="text-sm text-muted-foreground">N'oubliez pas de pointer à la sortie</p>
            </div>
          ) : null}
        </div>

        {/* Time display */}
        {record && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 text-center p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                <LogIn className="h-4 w-4 text-success" />
                Entrée
              </div>
              <p className="text-2xl font-bold font-mono">{record.entryTime || "—"}</p>
            </div>
            <div className="space-y-1 text-center p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                <LogOut className="h-4 w-4 text-destructive" />
                Sortie
              </div>
              <p className="text-2xl font-bold font-mono">{record.exitTime || "—"}</p>
            </div>
          </div>
        )}

        {/* Check-in/out buttons */}
        <div className="space-y-3">
          {!record || !record.entryTime ? (
            <Button className="w-full h-14 text-lg gap-3" onClick={onCheckIn} disabled={isProcessing}>
              {isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Scan className="h-5 w-5" />}
              Pointer l'entrée
            </Button>
          ) : !record.exitTime ? (
            <Button
              variant="outline"
              className="w-full h-14 text-lg gap-3 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent"
              onClick={onCheckOut}
              disabled={isProcessing}
            >
              {isProcessing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Scan className="h-5 w-5" />}
              Pointer la sortie
            </Button>
          ) : (
            <Button variant="secondary" className="w-full h-14 text-lg" disabled>
              <CheckCircle className="mr-2 h-5 w-5" />
              Journée complète
            </Button>
          )}
        </div>

        {/* Additional info */}
        {record && (
          <div className="pt-4 border-t space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Statut</span>
              {getStatusBadge(record.status)}
            </div>
            {record.device && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Appareil</span>
                <span className="text-xs">{record.device}</span>
              </div>
            )}
            {record.latitude && record.longitude && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Position</span>
                <a
                  href={`https://maps.google.com/?q=${record.latitude},${record.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs font-mono text-primary hover:underline"
                >
                  <MapPin className="h-3 w-3" />
                  {record.latitude.toFixed(4)}, {record.longitude.toFixed(4)}
                </a>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function OfficeQRSection() {
  const [selectedOffice, setSelectedOffice] = useState(officeLocations[0])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <MapPinned className="h-5 w-5" />
          QR Codes Fixes du Bureau
        </CardTitle>
        <CardDescription>Générer des QR codes pour les bornes de pointage</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select
          value={selectedOffice.id}
          onValueChange={(id) => setSelectedOffice(officeLocations.find((o) => o.id === id) || officeLocations[0])}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionner un bureau" />
          </SelectTrigger>
          <SelectContent>
            {officeLocations.map((office) => (
              <SelectItem key={office.id} value={office.id}>
                {office.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className="text-sm font-medium mb-2 text-success">Entrée</p>
            <QRCodeGenerator
              value={`OFFICE:${selectedOffice.id}:entry`}
              size={120}
              showDownload={true}
              showRegenerate={false}
            />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium mb-2 text-destructive">Sortie</p>
            <QRCodeGenerator
              value={`OFFICE:${selectedOffice.id}:exit`}
              size={120}
              showDownload={true}
              showRegenerate={false}
            />
          </div>
        </div>

        <Alert>
          <MapPin className="h-4 w-4" />
          <AlertDescription>
            Ces QR codes nécessitent une géolocalisation. Les employés doivent être à moins de {selectedOffice.radius}m
            du bureau.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}

export default function AttendancePage() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [modeFilter, setModeFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("2026-01-08")
  const [showScanner, setShowScanner] = useState(false)
  const [scanMode, setScanMode] = useState<"entry" | "exit">("entry")
  const [isProcessing, setIsProcessing] = useState(false)
  const [myAttendance, setMyAttendance] = useState<AttendanceRecord | undefined>(
    mockAttendance.find((a) => a.employeeId === "1" && a.date === "2026-01-08"),
  )
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null)

  const isEmployeeView = user?.role === "employee"
  const isManagerView = user?.role === "manager" || user?.role === "admin"

  // Filter attendance records for employee view
  const employeeAttendance = useMemo(() => {
    if (isEmployeeView) {
      return mockAttendance.filter((a) => a.employeeId === "1")
    }
    return mockAttendance
  }, [isEmployeeView])

  const filteredAttendance = useMemo(() => {
    let result = [...employeeAttendance]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter((a) => a.employeeName.toLowerCase().includes(query))
    }

    if (statusFilter !== "all") {
      result = result.filter((a) => a.status === statusFilter)
    }

    if (dateFilter && !isEmployeeView) {
      result = result.filter((a) => a.date === dateFilter)
    }

    return result
  }, [searchQuery, statusFilter, dateFilter, employeeAttendance, isEmployeeView])

  const presentCount = employeeAttendance.filter((a) => a.status === "present" && a.date === dateFilter).length
  const lateCount = employeeAttendance.filter((a) => a.status === "late" && a.date === dateFilter).length
  const absentCount = employeeAttendance.filter((a) => a.status === "absent" && a.date === dateFilter).length

  const handleCheckIn = () => {
    setScanMode("entry")
    setShowScanner(true)
  }

  const handleCheckOut = () => {
    setScanMode("exit")
    setShowScanner(true)
  }

  const handleEmployeeClick = (employeeId: string) => {
    setSelectedEmployeeId(employeeId)
  }

  const handleBackToTeamList = () => {
    setSelectedEmployeeId(null)
  }

  const handleScan = async (qrCode: string) => {
    setShowScanner(false)
    setIsProcessing(true)

    try {
      // Check if we're in browser environment
      if (typeof window === 'undefined' || !navigator.geolocation) {
        throw new Error("Géolocalisation non disponible")
      }

      // Get current location
      const position = await getCurrentPosition()

      // Parse QR code
      const officeQR = parseOfficeQRToken(qrCode)
      let employee = null
      let mode = "qr_personal"

      if (officeQR.isOfficeQR) {
        // Fixed office QR - verify geofence
        const office = officeLocations.find((o) => o.id === officeQR.officeId)
        if (!office) {
          throw new Error("Bureau non reconnu")
        }

        if (!isWithinGeofence(position.latitude, position.longitude, office)) {
          const nearest = findNearestOffice(position.latitude, position.longitude)
          throw new Error(`Vous êtes en dehors de la zone autorisée. Distance: ${nearest?.distance.toFixed(0)}m`)
        }

        // For office QR, use current logged-in user
        employee = getEmployeeById("1")
        if (!employee) {
          throw new Error("Employé non trouvé")
        }
        mode = "qr_fixed"
      } else {
        // Personal QR - find employee by token
        employee = mockEmployees.find((e) => e.qrCodeToken === qrCode)
        if (!employee) {
          throw new Error("QR code invalide ou employé non trouvé")
        }
        mode = "qr_personal"
      }

      // Simulate delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const now = new Date()
      const timeString = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
      const isLate = scanMode === "entry" && now.getHours() >= 8 && now.getMinutes() > 15

      // Update attendance record
      if (scanMode === "entry") {
        const newRecord: AttendanceRecord = {
          id: `att-${Date.now()}`,
          employeeId: employee.id,
          employeeName: `${employee.lastName} ${employee.firstName}`,
          date: "2026-01-08",
          entryTime: timeString,
          mode: mode as "manual" | "app" | "biometric",
          device: typeof navigator !== 'undefined' && navigator.userAgent.includes("Mobile") ? "Mobile" : "Desktop",
          latitude: position.latitude,
          longitude: position.longitude,
          status: isLate ? "late" : "present",
        }
        setMyAttendance(newRecord)

        toast.success(`Bienvenue, ${employee.firstName}!`, {
          description: `Pointage d'entrée enregistré à ${timeString}`,
        })
      } else {
        if (myAttendance) {
          setMyAttendance({
            ...myAttendance,
            exitTime: timeString,
          })
        }

        toast.success(`Au revoir, ${employee.firstName}!`, {
          description: `Pointage de sortie enregistré à ${timeString}`,
        })
      }
    } catch (error) {
      toast.error("Erreur de pointage", {
        description: error instanceof Error ? error.message : "Une erreur est survenue",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          {isEmployeeView ? "Mon Pointage" : "Pointage & Planning"}
        </h1>
        <p className="text-muted-foreground">
          {isEmployeeView
            ? "Pointez vos entrées/sorties et consultez votre historique"
            : "Gérez votre présence et consultez les plannings"}
        </p>
      </div>

      {/* Stats */}
      {!isEmployeeView && (
        <div className="grid gap-4 sm:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Employés Total</CardDescription>
              <CardTitle className="text-3xl">{mockEmployees.length}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Présents Aujourd'hui</CardDescription>
              <CardTitle className="text-3xl text-success">{presentCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>En Retard</CardDescription>
              <CardTitle className="text-3xl text-warning">{lateCount}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Absents</CardDescription>
              <CardTitle className="text-3xl text-destructive">{absentCount}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <div className={`grid gap-6 ${isEmployeeView ? "" : "lg:grid-cols-3"}`}>
        {/* Main content area */}
        <div className={isEmployeeView ? "w-full" : "lg:col-span-2"}>
          <Tabs defaultValue={isEmployeeView ? "history" : "schedule"}>
            <TabsList className={`grid w-full ${isEmployeeView ? "grid-cols-1" : "grid-cols-2"}`}>
              {!isEmployeeView && (
                <TabsTrigger value="schedule" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Planning
                </TabsTrigger>
              )}
              <TabsTrigger value="history" className="gap-2">
                <Clock className="h-4 w-4" />
                {isEmployeeView ? "Mon Historique" : "Historique"}
              </TabsTrigger>
            </TabsList>

            {!isEmployeeView && (
              <TabsContent value="checkin" className="mt-4 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Check-in card */}
                  <Card className="border-success/20">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-2 text-success">
                        <LogIn className="h-5 w-5" />
                        Pointage d'Entrée
                      </CardTitle>
                      <CardDescription>Scannez votre badge QR ou le QR du bureau</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        className="w-full h-24 text-lg gap-3"
                        onClick={handleCheckIn}
                        disabled={isProcessing || (myAttendance?.entryTime && !myAttendance?.exitTime)}
                      >
                        {isProcessing && scanMode === "entry" ? (
                          <Loader2 className="h-8 w-8 animate-spin" />
                        ) : (
                          <Scan className="h-8 w-8" />
                        )}
                        Scanner pour Entrer
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Check-out card */}
                  <Card className="border-destructive/20">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-2 text-destructive">
                        <LogOut className="h-5 w-5" />
                        Pointage de Sortie
                      </CardTitle>
                      <CardDescription>Scannez votre badge QR ou le QR du bureau</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="outline"
                        className="w-full h-24 text-lg gap-3 border-destructive/50 hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                        onClick={handleCheckOut}
                        disabled={isProcessing || !myAttendance?.entryTime || !!myAttendance?.exitTime}
                      >
                        {isProcessing && scanMode === "exit" ? (
                          <Loader2 className="h-8 w-8 animate-spin" />
                        ) : (
                          <Scan className="h-8 w-8" />
                        )}
                        Scanner pour Sortir
                      </Button>
                    </CardContent>
                  </Card>
                </div>

                {/* Office QR Section for admins */}
                <OfficeQRSection />
              </TabsContent>
            )}

            {!isEmployeeView && (
              <TabsContent value="schedule" className="mt-4">
                {selectedEmployeeId ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={handleBackToTeamList}>
                        ← Retour à la liste
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        Planning de {mockEmployees.find(e => e.id === selectedEmployeeId)?.firstName} {mockEmployees.find(e => e.id === selectedEmployeeId)?.lastName}
                      </span>
                    </div>
                    {/* Here we would show the employee's personal planning */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Planning Personnel</CardTitle>
                        <CardDescription>Planning de l'employé sélectionné</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground">
                          Fonctionnalité en développement - Le planning personnel de l'employé s'affichera ici.
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                ) : (
                  <TeamPlanningList onEmployeeClick={handleEmployeeClick} />
                )}
              </TabsContent>
            )}

            <TabsContent value="history" className="mt-4">
              <Card>
                <CardHeader>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <CardTitle>{isEmployeeView ? "Mon Historique de Pointage" : "Historique de Pointage"}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      {!isEmployeeView && (
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                          <Input
                            placeholder="Rechercher..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 w-[150px]"
                          />
                        </div>
                      )}
                      {!isEmployeeView && (
                        <Input
                          type="date"
                          value={dateFilter}
                          onChange={(e) => setDateFilter(e.target.value)}
                          className="w-[140px]"
                        />
                      )}
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[120px]">
                          <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Tous</SelectItem>
                          <SelectItem value="present">Présent</SelectItem>
                          <SelectItem value="late">En retard</SelectItem>
                          <SelectItem value="absent">Absent</SelectItem>
                        </SelectContent>
                      </Select>

                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {!isEmployeeView && <TableHead>Employé</TableHead>}
                        <TableHead>Date</TableHead>
                        <TableHead>Entrée</TableHead>
                        <TableHead>Sortie</TableHead>
                        {!isEmployeeView && <TableHead>Position</TableHead>}
                        <TableHead>Statut</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAttendance.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={isEmployeeView ? 5 : 7} className="h-24 text-center">
                            <p className="text-muted-foreground">Aucun enregistrement trouvé</p>
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredAttendance.map((record) => (
                          <TableRow key={record.id}>
                            {!isEmployeeView && (
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                      {record.employeeName
                                        .split(" ")
                                        .map((n) => n[0])
                                        .join("")
                                        .slice(0, 2)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-medium text-sm">{record.employeeName}</span>
                                </div>
                              </TableCell>
                            )}
                            <TableCell className="text-sm">{record.date}</TableCell>
                            <TableCell className="font-mono text-sm">{record.entryTime || "—"}</TableCell>
                            <TableCell className="font-mono text-sm">{record.exitTime || "—"}</TableCell>
                            {!isEmployeeView && (
                              <TableCell>
                                {record.latitude && record.longitude ? (
                                  <a
                                    href={`https://maps.google.com/?q=${record.latitude},${record.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                                  >
                                    <MapPin className="h-3 w-3" />
                                    Voir
                                  </a>
                                ) : (
                                  <span className="text-muted-foreground text-xs">—</span>
                                )}
                              </TableCell>
                            )}
                            <TableCell>{getStatusBadge(record.status)}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {isEmployeeView && (
              <TabsContent value="checkin" className="mt-4 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Check-in card */}
                  <Card className="border-success/20">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-2 text-success">
                        <LogIn className="h-5 w-5" />
                        Pointage d'Entrée
                      </CardTitle>
                      <CardDescription>Scannez votre badge QR ou le QR du bureau</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        className="w-full h-24 text-lg gap-3"
                        onClick={handleCheckIn}
                        disabled={isProcessing || (myAttendance?.entryTime && !myAttendance?.exitTime)}
                      >
                        {isProcessing && scanMode === "entry" ? (
                          <Loader2 className="h-8 w-8 animate-spin" />
                        ) : (
                          <Scan className="h-8 w-8" />
                        )}
                        Scanner pour Entrer
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Check-out card */}
                  <Card className="border-destructive/20">
                    <CardHeader className="pb-4">
                      <CardTitle className="flex items-center gap-2 text-destructive">
                        <LogOut className="h-5 w-5" />
                        Pointage de Sortie
                      </CardTitle>
                      <CardDescription>Scannez votre badge QR ou le QR du bureau</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        variant="outline"
                        className="w-full h-24 text-lg gap-3 border-destructive/50 hover:bg-destructive hover:text-destructive-foreground bg-transparent"
                        onClick={handleCheckOut}
                        disabled={isProcessing || !myAttendance?.entryTime || !!myAttendance?.exitTime}
                      >
                        {isProcessing && scanMode === "exit" ? (
                          <Loader2 className="h-8 w-8 animate-spin" />
                        ) : (
                          <Scan className="h-8 w-8" />
                        )}
                        Scanner pour Sortir
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>


      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScan={handleScan}
          onClose={() => setShowScanner(false)}
          title={scanMode === "entry" ? "Scanner pour Entrer" : "Scanner pour Sortir"}
          description="Positionnez le QR code dans le cadre"
        />
      )}
    </div>
  )
}
