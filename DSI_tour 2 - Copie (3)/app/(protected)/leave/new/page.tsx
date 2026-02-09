"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, CalendarDays, MapPin, FileText, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/contexts/auth-context"
import { api, getLeaveCounterByEmployee, type LeaveType, type Employee } from "@/lib/api"
import { toast } from "sonner"

export default function NewLeaveRequestPage() {
  const router = useRouter()
  const { user } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([])
  const [employees, setEmployees] = useState<Employee[]>([])
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [leaveCounter, setLeaveCounter] = useState<any | null>(null)

  const [formData, setFormData] = useState({
    type: "",
    startDate: "",
    endDate: "",
    reason: "",
    placeOfEnjoyment: "",
  })

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [ltRes, empRes] = await Promise.all([api.leave.getLeaveTypes(), api.employees.getEmployees()])
        if (!mounted) return
        setLeaveTypes(ltRes.data)
        setEmployees(empRes.data)
        const found = empRes.data.find((emp: any) => emp.userId === user.id) || empRes.data[0]
        setEmployee(found)
        if (found) {
          const lc = await api.leave.getLeaveCounters({ employeeId: found.id })
          setLeaveCounter(lc.data[0] || null)
        }
      } catch (err) {
        console.error(err)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  if (!user) return null

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0
    const start = new Date(formData.startDate)
    const end = new Date(formData.endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.type || !formData.startDate || !formData.endDate || !formData.reason) {
      toast.error("Champs requis", {
        description: "Veuillez remplir tous les champs obligatoires.",
      })
      return
    }

    const startDate = new Date(formData.startDate)
    const endDate = new Date(formData.endDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (startDate < today) {
      toast.error("Date invalide", {
        description: "La date de début ne peut pas être dans le passé.",
      })
      return
    }

    if (endDate < startDate) {
      toast.error("Date invalide", {
        description: "La date de fin doit être après la date de début.",
      })
      return
    }

    const daysRequested = calculateDays()
    const selectedType = leaveTypes.find((t: LeaveType) => t.id === formData.type)

    if (selectedType && leaveCounter && daysRequested > leaveCounter.remaining && selectedType.label.toLowerCase().includes('annual')) {
      toast.error("Solde insuffisant", {
        description: `Vous n'avez que ${leaveCounter.remaining} jours de congé annuel restants.`,
      })
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))

    toast.success("Demande de congé soumise", {
      description: "Votre demande de congé a été soumise avec succès et est en attente d'approbation.",
    })

    setIsSubmitting(false)
    router.push("/leave")
  }

  const daysRequested = calculateDays()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/leave">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Demander un nouveau congé</h1>
          <p className="text-muted-foreground">Soumettre une nouvelle demande de congé</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Leave Balance */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Solde de congé</CardTitle>
            <CardDescription>Vos jours de congé disponibles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Congé annuel</span>
              <span className="text-sm text-muted-foreground">{leaveCounter?.remaining || 0} jours</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Congé maladie</span>
              <span className="text-sm text-muted-foreground">10 jours</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Congé maternité</span>
              <span className="text-sm text-muted-foreground">90 jours</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Congé paternité</span>
              <span className="text-sm text-muted-foreground">15 jours</span>
            </div>
          </CardContent>
        </Card>

        {/* Leave Request Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Formulaire de demande</CardTitle>
            <CardDescription>Remplissez les détails de votre demande de congé</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="type">Type de congé *</Label>
                  <Select value={formData.type} onValueChange={(value) => handleInputChange("type", value)}>
                    <SelectTrigger id="type">
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                    <SelectContent>
                      {leaveTypes.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.label} ({type.allowedDays} jours)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Jours demandés</Label>
                  <div className="flex items-center h-10 px-3 border rounded-md bg-muted">
                    <span className="text-sm">{daysRequested} jour{daysRequested !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Date de début *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => handleInputChange("startDate", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">Date de fin *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => handleInputChange("endDate", e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="placeOfEnjoyment">Lieu de jouissance *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="placeOfEnjoyment"
                    placeholder="Ex: Antananarivo, Nosy Be, etc."
                    value={formData.placeOfEnjoyment}
                    onChange={(e) => handleInputChange("placeOfEnjoyment", e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">Motif de la demande *</Label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Textarea
                    id="reason"
                    placeholder="Décrivez brièvement le motif de votre demande de congé..."
                    value={formData.reason}
                    onChange={(e) => handleInputChange("reason", e.target.value)}
                    className="pl-10 min-h-[100px]"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="outline" asChild>
                  <Link href="/leave">Annuler</Link>
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Soumission...
                    </>
                  ) : (
                    <>
                      <CalendarDays className="mr-2 h-4 w-4" />
                      Soumettre la demande
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
