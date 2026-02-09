"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, Loader2, Upload, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { mockDirections, mockServices, mockFunctions } from "@/lib/mock-data"
import { toast } from "sonner"


interface ChildForm {
  name: string
  sex: "M" | "F" | ""
  dateOfBirth: string
}

// Phone mask formatter function
const formatPhoneNumber = (value: string) => {
  // Remove all non-digit characters except +
  const cleaned = value.replace(/[^\d+]/g, '')

  // If it starts with +, format as Malagasy number
  if (cleaned.startsWith('+')) {
    const digits = cleaned.replace(/\D/g, '')
    if (digits.startsWith('261')) {
      const malagasyDigits = digits.slice(3)
      if (malagasyDigits.length <= 9) {
        const formatted = malagasyDigits.replace(/(\d{2})(\d{2})?(\d{3})?(\d{2})?/, (match, p1, p2, p3, p4) => {
          let result = `+261 ${p1}`
          if (p2) result += ` ${p2}`
          if (p3) result += ` ${p3}`
          if (p4) result += ` ${p4}`
          return result
        })
        return formatted
      }
    }
  }

  // Default formatting for Malagasy numbers
  const digits = cleaned.replace(/\D/g, '')
  if (digits.length <= 9) {
    return digits.replace(/(\d{2})(\d{2})?(\d{3})?(\d{2})?/, (match, p1, p2, p3, p4) => {
      let result = `+261 ${p1}`
      if (p2) result += ` ${p2}`
      if (p3) result += ` ${p3}`
      if (p4) result += ` ${p4}`
      return result
    })
  }

  return value
}

// Matricule mask formatter function
const formatMatricule = (value: string) => {
  // Remove all non-alphanumeric characters except I and M
  const cleaned = value.replace(/[^IM\d]/gi, '').toUpperCase()

  // Ensure it starts with IM
  if (!cleaned.startsWith('IM')) {
    return 'IM'
  }

  // Take IM + up to 6 digits
  const digits = cleaned.slice(2).replace(/\D/g, '')
  return 'IM' + digits.slice(0, 6)
}

// Email mask formatter function
const formatEmail = (value: string) => {
  // Allow only valid email characters: letters, digits, @, ., -, _
  // Convert to lowercase for consistency
  return value.replace(/[^a-zA-Z0-9@._-]/g, '').toLowerCase()
}

// SOA mask formatter function
const formatSOA = (value: string) => {
  // Remove all non-alphanumeric characters and convert to uppercase
  const cleaned = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()

  // Format as XX-XX-X-XXX-XXXXX
  const parts = [
    cleaned.slice(0, 2),
    cleaned.slice(2, 4),
    cleaned.slice(4, 5),
    cleaned.slice(5, 8),
    cleaned.slice(8, 13)
  ]

  // Join parts with dashes, filtering out empty parts
  return parts.filter(p => p).join('-')
}

// CIN mask formatter function
const formatCIN = (value: string) => {
  // Remove all non-digit characters and limit to 12 digits
  const cleaned = value.replace(/\D/g, '').slice(0, 12)

  // Format as XXX XXX XXX XXX (12 digits max)
  const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,3})$/)
  if (match) {
    return [match[1], match[2], match[3], match[4]].filter(Boolean).join(' ')
  }

  return cleaned
}

export default function NewEmployeePage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedDirection, setSelectedDirection] = useState("")
  const [selectedService, setSelectedService] = useState("")
  const [children, setChildren] = useState<ChildForm[]>([])
  const [contractType, setContractType] = useState("")
  const [contractStartDate, setContractStartDate] = useState("")
  const [contractEndDate, setContractEndDate] = useState("")
  const [phone, setPhone] = useState("")
  const [emergencyContact, setEmergencyContact] = useState("")
  const [matricule, setMatricule] = useState("")
  const [email, setEmail] = useState("")
  const [soa, setSoa] = useState("")
  const [cin, setCin] = useState("")

  const filteredServices = mockServices.filter((s) => s.directionId === selectedDirection)
  const filteredFunctions = mockFunctions.filter((f) => f.serviceId === selectedService)

  const addChild = () => {
    setChildren([...children, { name: "", sex: "", dateOfBirth: "" }])
  }

  const removeChild = (index: number) => {
    setChildren(children.filter((_, i) => i !== index))
  }

  const updateChild = (index: number, field: keyof ChildForm, value: string) => {
    const updated = [...children]
    updated[index] = { ...updated[index], [field]: value }
    setChildren(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Validate contract fields
    if (!contractType || !contractStartDate) {
      toast.error("Contract information required", {
        description: "Please fill in the contract type and start date.",
      })
      setIsSubmitting(false)
      return
    }

    // Validate contract end date for CDD
    if (contractType === "CDD" && !contractEndDate) {
      toast.error("Contract end date required", {
        description: "End date is required for fixed-term contracts (CDD).",
      })
      setIsSubmitting(false)
      return
    }

    // Simulate API call with contract data
    const employeeData = {
      // ... other employee data
      email,
      contract: {
        type: contractType,
        startDate: contractStartDate,
        endDate: contractEndDate || undefined,
      },
    }

    console.log("Creating employee with contract:", employeeData)

    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast.success("Employee created", {
      description: "The new employee has been added successfully with contract information.",
    })

    setIsSubmitting(false)
    router.push("/employees")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/employees">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ajouter un nouvel employé</h1>
          <p className="text-muted-foreground">Créer une nouvelle fiche employé</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="personal" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 h-auto">
            <TabsTrigger value="personal" className="text-xs sm:text-sm">
              Personnel
            </TabsTrigger>
            <TabsTrigger value="identity" className="text-xs sm:text-sm">
              Identite
            </TabsTrigger>
            <TabsTrigger value="family" className="text-xs sm:text-sm">
              Famille
            </TabsTrigger>
            <TabsTrigger value="career" className="text-xs sm:text-sm">
              Carriere
            </TabsTrigger>
            <TabsTrigger value="education" className="text-xs sm:text-sm">
              Education
            </TabsTrigger>
            <TabsTrigger value="assignment" className="text-xs sm:text-sm">
              Affectation
            </TabsTrigger>
          </TabsList>

          {/* Personal Information */}
          <TabsContent value="personal">
            <Card>
              <CardHeader>
                <CardTitle>Informations Personnelles</CardTitle>
                <CardDescription>Informations personnelles de base de l'employé</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-2">
                    <Avatar className="h-24 w-24">
                      <AvatarFallback className="bg-primary/10 text-primary text-xl">?</AvatarFallback>
                    </Avatar>
                    <Button type="button" variant="outline" size="sm">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Photo
                    </Button>
                  </div>

                  <div className="flex-1 grid gap-4 sm:grid-cols-2 w-full">
                    <div className="space-y-2">
                      <Label htmlFor="im">IM *</Label>
                      <Input
                        id="im"
                        placeholder="IM001234"
                        value={matricule}
                        onChange={(e) => setMatricule(formatMatricule(e.target.value))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Nom</Label>
                      <Input id="lastName" placeholder="RAKOTO" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Prénom</Label>
                      <Input id="firstName" placeholder="Jean Pierre" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sex">Sexe</Label>
                      <Select required>
                        <SelectTrigger id="sex">
                          <SelectValue placeholder="Selectionner le sexe" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M">Masculin</SelectItem>
                          <SelectItem value="F">Féminin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="dob">Date de naissance</Label>
                    <Input id="dob" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pob">Lieu de naissance </Label>
                    <Input id="pob" placeholder="Antananarivo" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Contact</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+261 34 12 345 67"
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@gov.mg"
                      value={email}
                      onChange={(e) => setEmail(formatEmail(e.target.value))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="locality">Localité</Label>
                    <Input id="locality" placeholder="Antananarivo" />
                  </div>
                  <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                    <Label htmlFor="address">Adresse</Label>
                    <Textarea id="address" placeholder="Lot IVG 123, Analakely, Antananarivo 101" required />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Identity */}
          <TabsContent value="identity">
            <Card>
              <CardHeader>
                <CardTitle>CIN</CardTitle>
                <CardDescription>Informations sur les documents d'identité</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="cin">Numero CIN</Label>
                    <Input
                      id="cin"
                      placeholder="101 234 567 890"
                      value={cin}
                      onChange={(e) => setCin(formatCIN(e.target.value))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinDate">Date de délivrance</Label>
                    <Input id="cinDate" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinPlace">Lieu de délivrance</Label>
                    <Input id="cinPlace" placeholder="Antananarivo" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinDuplicate">Duplicata</Label>
                    <Select>
                      <SelectTrigger id="cinDuplicate">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">No (Non)</SelectItem>
                        <SelectItem value="yes">Yes (Oui)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinDupPlace">Lieu de duplicata</Label>
                    <Input id="cinDupPlace" placeholder="le cas echeant" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="family">
            <Card>
              <CardHeader>
                <CardTitle>Situation Familiale</CardTitle>
                <CardDescription>Informations sur l'état civil, le conjoint et les enfants</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="maritalStatus">Situation matrimoniale</Label>
                    <Select required>
                      <SelectTrigger id="maritalStatus">
                        <SelectValue placeholder="Selectionner le statut" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">Célibataire</SelectItem>
                        <SelectItem value="married">Marié(e)</SelectItem>
                        <SelectItem value="divorced">Divorcé(e)</SelectItem>
                        <SelectItem value="widowed">Veuf/Veuve</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maritalRef">Réf. situation matrimoniale</Label>
                    <Input id="maritalRef" placeholder="MAR-2024-001" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">
                      Personne à contacter en cas d'urgence
                    </Label>
                    <Input
                      id="emergencyContact"
                      type="tel"
                      placeholder="+261 38 53 679 95"
                      value={emergencyContact}
                      onChange={(e) => setEmergencyContact(formatPhoneNumber(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3">Conjoint</h4>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="spouseName">Nom du conjoint</Label>
                      <Input id="spouseName" placeholder="nom et prenom" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spouseFunction">Fonction du conjoint</Label>
                      <Input id="spouseFunction" placeholder="profession" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spouseMinistry">Ministère d'origine du conjoint</Label>
                      <Input id="spouseMinistry" placeholder="nom du ministere" />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium">Enfants</h4>
                    <Button type="button" variant="outline" size="sm" onClick={addChild}>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter un enfant
                    </Button>
                  </div>

                  {children.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun enfant ajouté. Cliquez sur « Ajouter un enfant » pour en ajouter un.</p>
                  ) : (
                    <div className="space-y-4">
                      {children.map((child, index) => (
                        <div key={index} className="flex gap-4 items-end p-4 border rounded-lg">
                          <div className="flex-1 grid gap-4 sm:grid-cols-3">
                            <div className="space-y-2">
                              <Label>Nom de l'enfant</Label>
                              <Input
                                value={child.name}
                                onChange={(e) => updateChild(index, "name", e.target.value)}
                                placeholder="Full name"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Sexe de l'enfant</Label>
                              <Select value={child.sex} onValueChange={(value) => updateChild(index, "sex", value)}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="M">Homme</SelectItem>
                                  <SelectItem value="F">Femme</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Date de naissance</Label>
                              <Input
                                type="date"
                                value={child.dateOfBirth}
                                onChange={(e) => updateChild(index, "dateOfBirth", e.target.value)}
                              />
                            </div>
                          </div>
                          <Button type="button" variant="ghost" size="icon" onClick={() => removeChild(index)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Career */}
          <TabsContent value="career">
            <Card>
              <CardHeader>
                <CardTitle>Carrière et Administration</CardTitle>
                <CardDescription>Détails sur l'emploi et la classification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="hireDate">Date d'embauche</Label>
                    <Input id="hireDate" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="effectiveDate">Date d'effet</Label>
                    <Input id="effectiveDate" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade</Label>
                    <Select required>
                      <SelectTrigger id="grade">
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A1">A1</SelectItem>
                        <SelectItem value="A2">A2</SelectItem>
                        <SelectItem value="A3">A3</SelectItem>
                        <SelectItem value="B1">B1</SelectItem>
                        <SelectItem value="B2">B2</SelectItem>
                        <SelectItem value="C1">C1</SelectItem>
                        <SelectItem value="C2">C2</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="index">Indice</Label>
                    <Input id="index" type="number" placeholder="450" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="corpsCode">Code corps</Label>
                    <Input id="corpsCode" placeholder="ADM" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="corpsBD">Corps BD</Label>
                    <Input id="corpsBD" placeholder="Administration Générale" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="welcomeCategory">Catégorie d'accueil</Label>
                    <Select>
                      <SelectTrigger id="welcomeCategory">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CAT-A">CAT-A</SelectItem>
                        <SelectItem value="CAT-B">CAT-B</SelectItem>
                        <SelectItem value="CAT-C">CAT-C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="odeCategory">Catégorie ODE</Label>
                    <Select>
                      <SelectTrigger id="odeCategory">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ODE-1">ODE-1</SelectItem>
                        <SelectItem value="ODE-2">ODE-2</SelectItem>
                        <SelectItem value="ODE-3">ODE-3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="chapter">Chapitre</Label>
                    <Input id="chapter" placeholder="Personnel" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="soa">SOA</Label>
                    <Input
                      id="soa"
                      placeholder="00-35-0-A22-00000"
                      value={soa}
                      onChange={(e) => setSoa(formatSOA(e.target.value))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="latestSituation">Dernière situation</Label>
                    <Select>
                      <SelectTrigger id="latestSituation">
                        <SelectValue placeholder="Select situation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="titular">Titulaire</SelectItem>
                        <SelectItem value="contract">Contractuel</SelectItem>
                        <SelectItem value="intern">Stagiaire</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="augureAttachment">Rattachement sur Augure</Label>
                    <Input id="augureAttachment" placeholder="Reference" />
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Mode de paiement</Label>
                    <Select>
                      <SelectTrigger id="paymentMethod">
                        <SelectValue placeholder="Select method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bank">Virement</SelectItem>
                        <SelectItem value="cash">Espèces</SelectItem>
                        <SelectItem value="check">Chèque</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank">Banque</Label>
                    <Select>
                      <SelectTrigger id="bank">
                        <SelectValue placeholder="Select bank" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bni">BNI Madagascar</SelectItem>
                        <SelectItem value="boa">BOA Madagascar</SelectItem>
                        <SelectItem value="bfv">BFV-SG</SelectItem>
                        <SelectItem value="access">Access Banque</SelectItem>
                        <SelectItem value="bmoi">BMOI</SelectItem>
                        <SelectItem value="mcb">MCB Madagascar</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="contractType">Type de contrat </Label>
                    <Select value={contractType} onValueChange={setContractType} required>
                      <SelectTrigger id="contractType">
                        <SelectValue placeholder="Select contract type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CDI">CDI (Permanent)</SelectItem>
                        <SelectItem value="CDD">CDD (Fixed-term)</SelectItem>
                        <SelectItem value="Stage">Stage (Internship)</SelectItem>
                        <SelectItem value="Interim">Interim (Temporary)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contractStartDate">Date de début</Label>
                    <Input
                      id="contractStartDate"
                      type="date"
                      value={contractStartDate}
                      onChange={(e) => setContractStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contractEndDate">Date de fin</Label>
                    <Input
                      id="contractEndDate"
                      type="date"
                      value={contractEndDate}
                      onChange={(e) => setContractEndDate(e.target.value)}
                      disabled={contractType === "CDI"}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="education">
            <Card>
              <CardHeader>
                <CardTitle>Formation et Qualifications</CardTitle>
                <CardDescription>Diplômes, spécialisations et langues</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="diploma">Diplôme</Label>
                    <Input id="diploma" placeholder="Master in Public Administration" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recruitmentDiploma">Diplôme de recrutement</Label>
                    <Input id="recruitmentDiploma" placeholder="License in Law" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="specializations">Spécialisations et/ou formation</Label>
                    <Textarea id="specializations" placeholder="Enter specializations, separated by commas" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="careerPath">Parcours</Label>
                    <Textarea id="careerPath" placeholder="Junior Admin → Senior Admin → Department Head" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="languages">Langues connues</Label>
                    <Input id="languages" placeholder="French, Malagasy, English" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="distinctions">Distinctions honorifiques</Label>
                    <Input id="distinctions" placeholder="Medal of Merit 2020" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assignment */}
          <TabsContent value="assignment">
            <Card>
              <CardHeader>
                <CardTitle>Affectation actuelle</CardTitle>
                <CardDescription>Placement organisationnel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="direction">Direction</Label>
                    <Select
                      value={selectedDirection}
                      onValueChange={(value) => {
                        setSelectedDirection(value)
                        setSelectedService("")
                      }}
                      required
                    >
                      <SelectTrigger id="direction">
                        <SelectValue placeholder="Selectionnez une direction" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockDirections.map((dir) => (
                          <SelectItem key={dir.id} value={dir.id}>
                            {dir.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service">Service</Label>
                    <Select
                      value={selectedService}
                      onValueChange={setSelectedService}
                      disabled={!selectedDirection}
                      required
                    >
                      <SelectTrigger id="service">
                        <SelectValue placeholder="Selectionez une service" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredServices.map((srv) => (
                          <SelectItem key={srv.id} value={srv.id}>
                            {srv.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="function">Fonction</Label>
                    <Select disabled={!selectedService} required>
                      <SelectTrigger id="function">
                        <SelectValue placeholder="Selectionez une fonction" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredFunctions.map((fn) => (
                          <SelectItem key={fn.id} value={fn.id}>
                            {fn.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="officeLocation">Localité bureau</Label>
                    <Input id="officeLocation" placeholder="Battiment A, 3e etage" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payrollLocation">Localité paie</Label>
                    <Input id="payrollLocation" placeholder="Tresorerie principale" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Statut</Label>
                    <Select>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Selectionner le status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Actif</SelectItem>
                        <SelectItem value="inactive">Inactif</SelectItem>
                        <SelectItem value="on_leave">En congé</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" asChild>
            <Link href="/employees">Annuler</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creation...
              </>
            ) : (
              "Créer l'employé"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
