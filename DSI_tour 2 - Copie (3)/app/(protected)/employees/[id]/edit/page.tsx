"use client"

import type React from "react"

import { use, useState, useEffect } from "react"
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
import { mockDirections, mockServices, mockFunctions, getEmployeeById } from "@/lib/mock-data"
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
  // Remove all non-digit characters
  const cleaned = value.replace(/\D/g, '')

  // Format as XXX XXX XXX XXX (12 digits max)
  const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,3})(\d{0,3})$/)
  if (match) {
    return [match[1], match[2], match[3], match[4]].filter(Boolean).join(' ')
  }

  return cleaned
}

export default function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedDirection, setSelectedDirection] = useState("")
  const [selectedService, setSelectedService] = useState("")
  const [children, setChildren] = useState<ChildForm[]>([])
  const [phone, setPhone] = useState("")
  const [emergencyContact, setEmergencyContact] = useState("")
  const [matricule, setMatricule] = useState("")
  const [email, setEmail] = useState("")
  const [soa, setSoa] = useState("")
  const [cin, setCin] = useState("")

  const employee = getEmployeeById(id)

  // Initialize form data with employee data
  useEffect(() => {
    if (employee) {
      setSelectedDirection(employee.directionId)
      setSelectedService(employee.serviceId)
      setChildren(employee.children.map(child => ({
        name: child.name,
        sex: child.sex,
        dateOfBirth: child.dateOfBirth
      })))
      setPhone(employee.phone)
      setEmergencyContact(employee.emergencyContact)
      setMatricule(formatMatricule(employee.im))
        setEmail(employee.email)
      setSoa(employee.soa)
      setCin(employee.cin)
    }
  }, [employee])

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

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast.success("Employé mis à jour", {
      description: "Les informations de l'employé ont été mises à jour avec succès.",
    })

    setIsSubmitting(false)
    router.push(`/employees/${id}`)
  }

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <p className="text-muted-foreground">Employé non trouvé</p>
        <Button asChild>
          <Link href="/employees">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour aux employés
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/employees/${id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Modifier employé</h1>
          <p className="text-muted-foreground">Mettre à jour les informations de l'employé</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="personal" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 h-auto">
            <TabsTrigger value="personal" className="text-xs sm:text-sm">
              Personnel
            </TabsTrigger>
            <TabsTrigger value="identity" className="text-xs sm:text-sm">
              Identité
            </TabsTrigger>
            <TabsTrigger value="family" className="text-xs sm:text-sm">
              Famille
            </TabsTrigger>
            <TabsTrigger value="career" className="text-xs sm:text-sm">
              Carrière
            </TabsTrigger>
            <TabsTrigger value="education" className="text-xs sm:text-sm">
              Formation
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
                <CardDescription>Détails personnels de base de l'employé</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  <div className="flex flex-col items-center gap-2">
                    <Avatar className="h-24 w-24">
                      <AvatarFallback className="bg-primary/10 text-primary text-xl">
                        {employee.firstName[0]}{employee.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <Button type="button" variant="outline" size="sm">
                      <Upload className="mr-2 h-4 w-4" />
                      Télécharger photo
                    </Button>
                  </div>

                  <div className="flex-1 grid gap-4 sm:grid-cols-2 w-full">
                    <div className="space-y-2">
                      <Label htmlFor="im">Matricule</Label>
                      <Input
                        id="im"
                        value={matricule}
                        onChange={(e) => setMatricule(formatMatricule(e.target.value))}
                        placeholder="IM001234"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Nom</Label>
                      <Input id="lastName" defaultValue={employee.lastName} placeholder="RAKOTO" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Prénom</Label>
                      <Input id="firstName" defaultValue={employee.firstName} placeholder="Jean Pierre" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sex">Sexe</Label>
                      <Select defaultValue={employee.sex} required>
                        <SelectTrigger id="sex">
                          <SelectValue placeholder="Sélectionner le sexe" />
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
                    <Label htmlFor="dob">Date de naissance *</Label>
                    <Input id="dob" type="date" defaultValue={employee.dateOfBirth.split('T')[0]} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pob">Lieu de naissance *</Label>
                    <Input id="pob" defaultValue={employee.placeOfBirth} placeholder="Antananarivo" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Contact *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                      placeholder="+261 34 12 345 67"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(formatEmail(e.target.value))}
                      placeholder="email@gov.mg"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="locality">Localité</Label>
                    <Input id="locality" defaultValue={employee.locality} placeholder="Antananarivo" />
                  </div>
                  <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                    <Label htmlFor="address">Adresse complète *</Label>
                    <Textarea id="address" defaultValue={employee.address} placeholder="Lot IVG 123, Analakely, Antananarivo 101" required />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Identity */}
          <TabsContent value="identity">
            <Card>
              <CardHeader>
                <CardTitle>Carte Identité Nationale (CIN)</CardTitle>
                <CardDescription>Informations du document d'identité</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="cin">Numéro CIN *</Label>
                    <Input
                      id="cin"
                      value={cin}
                      onChange={(e) => setCin(formatCIN(e.target.value))}
                      placeholder="101 234 567 890"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinDate">Date de délivrance *</Label>
                    <Input id="cinDate" type="date" defaultValue={employee.cinDateIssue.split('T')[0]} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinPlace">Lieu de délivrance *</Label>
                    <Input id="cinPlace" defaultValue={employee.cinPlaceIssue} placeholder="Antananarivo" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinDuplicate">Duplicata</Label>
                    <Select defaultValue={employee.cinDuplicate ? "yes" : "no"}>
                      <SelectTrigger id="cinDuplicate">
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no">Non</SelectItem>
                        <SelectItem value="yes">Oui</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cinDupPlace">Lieu de duplicata</Label>
                    <Input id="cinDupPlace" defaultValue={employee.cinDuplicatePlace} placeholder="Le cas échéant" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="family">
            <Card>
              <CardHeader>
                <CardTitle>Situation Familiale</CardTitle>
                <CardDescription>État civil, informations sur le conjoint et les enfants</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="maritalStatus">Situation matrimoniale *</Label>
                    <Select defaultValue={employee.maritalStatus} required>
                      <SelectTrigger id="maritalStatus">
                        <SelectValue placeholder="Sélectionner le statut" />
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
                    <Input id="maritalRef" defaultValue={employee.maritalStatusRef} placeholder="MAR-2024-001" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergencyContact">Personne à contacter en cas d'urgence *</Label>
                    <Input id="emergencyContact" defaultValue={employee.emergencyContact} placeholder="Nom - Téléphone" required />
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="text-sm font-medium mb-3">Informations du Conjoint</h4>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="spouseName">Nom du conjoint</Label>
                      <Input id="spouseName" defaultValue={employee.spouseName} placeholder="Nom complet" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spouseFunction">Fonction du conjoint</Label>
                      <Input id="spouseFunction" defaultValue={employee.spouseFunction} placeholder="Profession" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spouseMinistry">Ministère d'origine du conjoint</Label>
                      <Input id="spouseMinistry" defaultValue={employee.spouseMinistry} placeholder="Nom du ministère" />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium">Enfants</h4>
                    <Button type="button" variant="outline" size="sm" onClick={addChild}>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter enfant
                    </Button>
                  </div>

                  {children.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aucun enfant ajouté. Cliquez sur "Ajouter enfant" pour en ajouter.</p>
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
                                placeholder="Nom complet"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Sexe de l'enfant</Label>
                              <Select value={child.sex} onValueChange={(value) => updateChild(index, "sex", value)}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Sélectionner" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="M">Masculin</SelectItem>
                                  <SelectItem value="F">Féminin</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Date de naissance</Label>
                              <Input
                                type="date"
                                value={child.dateOfBirth.split('T')[0]}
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
                <CardDescription>Détails d'emploi et de classification</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="hireDate">Date d'embauche *</Label>
                    <Input id="hireDate" type="date" defaultValue={employee.hireDate.split('T')[0]} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="effectiveDate">Date d'effet *</Label>
                    <Input id="effectiveDate" type="date" defaultValue={employee.effectiveDate.split('T')[0]} required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="grade">Grade *</Label>
                    <Select defaultValue={employee.grade} required>
                      <SelectTrigger id="grade">
                        <SelectValue placeholder="Sélectionner le grade" />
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
                    <Label htmlFor="index">Indice *</Label>
                    <Input id="index" type="number" defaultValue={employee.index} placeholder="450" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="corpsCode">Code corps</Label>
                    <Input id="corpsCode" defaultValue={employee.corpsCode} placeholder="ADM" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="corpsBD">Corps BD</Label>
                    <Input id="corpsBD" defaultValue={employee.corpsBD} placeholder="Administration Générale" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="welcomeCategory">Catégorie d'accueil</Label>
                    <Select defaultValue={employee.welcomeCategory}>
                      <SelectTrigger id="welcomeCategory">
                        <SelectValue placeholder="Sélectionner la catégorie" />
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
                    <Select defaultValue={employee.odeCategory}>
                      <SelectTrigger id="odeCategory">
                        <SelectValue placeholder="Sélectionner la catégorie" />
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
                    <Input id="chapter" defaultValue={employee.chapter} placeholder="Personnel" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="soa">SOA</Label>
                    <Input
                      id="soa"
                      value={soa}
                      onChange={(e) => setSoa(formatSOA(e.target.value))}
                      placeholder="SOA-2024"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="latestSituation">Dernière situation</Label>
                    <Select defaultValue={employee.latestSituation}>
                      <SelectTrigger id="latestSituation">
                        <SelectValue placeholder="Sélectionner la situation" />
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
                    <Input id="augureAttachment" defaultValue={employee.augureAttachment} placeholder="Référence" />
                  </div>
                </div>

                <Separator />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="paymentMethod">Mode de paiement</Label>
                    <Select defaultValue={employee.paymentMethod}>
                      <SelectTrigger id="paymentMethod">
                        <SelectValue placeholder="Sélectionner la méthode" />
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
                    <Select defaultValue={employee.bank}>
                      <SelectTrigger id="bank">
                        <SelectValue placeholder="Sélectionner la banque" />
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
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="education">
            <Card>
              <CardHeader>
                <CardTitle>Formation & Qualifications</CardTitle>
                <CardDescription>Diplômes, spécialisations et langues</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="diploma">Diplôme</Label>
                    <Input id="diploma" defaultValue={employee.diploma} placeholder="Master en Administration Publique" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recruitmentDiploma">Diplôme de recrutement</Label>
                    <Input id="recruitmentDiploma" defaultValue={employee.recruitmentDiploma} placeholder="Licence en Droit" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="specializations">Spécialisations et/ou formation</Label>
                    <Textarea id="specializations" defaultValue={employee.specializations.join(", ")} placeholder="Entrez les spécialisations, séparées par des virgules" />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="careerPath">Parcours</Label>
                    <Textarea id="careerPath" defaultValue={employee.careerPath} placeholder="Junior Admin → Senior Admin → Chef de département" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="languages">Langues connues</Label>
                    <Input id="languages" defaultValue={employee.languages.join(", ")} placeholder="Français, Malgache, Anglais" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="distinctions">Distinctions honorifiques</Label>
                    <Input id="distinctions" defaultValue={employee.honoraryDistinctions.join(", ")} placeholder="Médaille de Mérite 2020" />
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
                    <Label htmlFor="direction">Direction *</Label>
                    <Select
                      value={selectedDirection}
                      onValueChange={(value) => {
                        setSelectedDirection(value)
                        setSelectedService("")
                      }}
                      required
                    >
                      <SelectTrigger id="direction">
                        <SelectValue placeholder="Sélectionner la direction" />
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
                    <Label htmlFor="service">Service *</Label>
                    <Select
                      value={selectedService}
                      onValueChange={setSelectedService}
                      disabled={!selectedDirection}
                      required
                    >
                      <SelectTrigger id="service">
                        <SelectValue placeholder="Sélectionner le service" />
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
                    <Label htmlFor="function">Fonction *</Label>
                    <Select disabled={!selectedService} required>
                      <SelectTrigger id="function">
                        <SelectValue placeholder="Sélectionner la fonction" />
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
                    <Input id="officeLocation" defaultValue={employee.officeLocation} placeholder="Bâtiment A, Étage 3" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payrollLocation">Localité paie</Label>
                    <Input id="payrollLocation" defaultValue={employee.payrollLocation} placeholder="Bureau principal du Trésor" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Statut</Label>
                    <Select defaultValue={employee.status}>
                      <SelectTrigger id="status">
                        <SelectValue placeholder="Sélectionner le statut" />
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
            <Link href={`/employees/${id}`}>Annuler</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mise à jour...
              </>
            ) : (
              "Mettre à jour l'employé"
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
