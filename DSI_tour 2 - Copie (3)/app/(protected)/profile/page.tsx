"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { toast } from "sonner"
import { api, getServicesByDirection, getFunctionsByService, type Employee } from "@/lib/api"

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

// Phone mask formatter function
const formatPhoneNumber = (value: string): string => {
  // Remove all non-digit characters except +
  let cleaned = value.replace(/[^\d+]/g, '')

  // Ensure it starts with +261
  if (!cleaned.startsWith('+261')) {
    if (cleaned.startsWith('261')) {
      cleaned = '+' + cleaned
    } else if (cleaned.startsWith('+')) {
      cleaned = '+261' + cleaned.slice(1)
    } else {
      cleaned = '+261' + cleaned
    }
  }

  // Format as +261 XX XX XXX XX
  const digits = cleaned.slice(4).replace(/\D/g, '') // Get digits after +261
  let formatted = '+261'

  if (digits.length > 0) formatted += ' ' + digits.slice(0, 2)
  if (digits.length > 2) formatted += ' ' + digits.slice(2, 4)
  if (digits.length > 4) formatted += ' ' + digits.slice(4, 7)
  if (digits.length > 7) formatted += ' ' + digits.slice(7, 9)

  return formatted.trim()
}

// Emergency contact mask formatter function
const formatEmergencyContact = (value: string) => {
  // Allow letters, spaces, digits, +, -, (, ), and .
  return value.replace(/[^a-zA-Z\s\d\+\-\(\)\.]/gi, '').replace(/\s+/g, ' ')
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


export default function ProfilePage() {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)

  // Get employee data
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [formData, setFormData] = useState<Partial<Employee>>({})
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      setIsLoading(true)
      try {
        const empRes = await api.employees.getEmployees()
        if (!mounted) return
        const found = empRes.data.find((emp: any) => emp.email === user?.email) || empRes.data[0]
        setEmployee(found)
        setFormData(found || {})
      } catch (err) {
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [user])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleChildrenChange = (index: number, field: string, value: string) => {
    const updatedChildren = [...formData.children]
    updatedChildren[index] = { ...updatedChildren[index], [field]: value }
    setFormData(prev => ({ ...prev, children: updatedChildren }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Updating profile:", formData)
    toast.success("Profil mis à jour avec succès")
    setIsEditing(false)
  }

  const toggleEdit = () => {
    setIsEditing(!isEditing)
  }

  const initials = employee ? `${employee.firstName[0]}${employee.lastName[0]}`.toUpperCase() : ""

  const [availableServices, setAvailableServices] = useState<any[]>([])
  const [availableFunctions, setAvailableFunctions] = useState<any[]>([])

  useEffect(() => {
    let mounted = true
    async function loadServices() {
      try {
        if (formData.directionId) {
          const sv = await getServicesByDirection(formData.directionId as string)
          if (!mounted) return
          setAvailableServices(sv)
        } else {
          const sv = await api.organization.getServices()
          if (!mounted) return
          setAvailableServices(sv)
        }
      } catch (err) {
        console.error(err)
      }
    }
    loadServices()
    return () => { mounted = false }
  }, [formData.directionId])

  useEffect(() => {
    let mounted = true
    async function loadFunctions() {
      try {
        if (formData.serviceId) {
          const fs = await getFunctionsByService(formData.serviceId as string)
          if (!mounted) return
          setAvailableFunctions(fs)
        } else {
          setAvailableFunctions([])
        }
      } catch (err) {
        console.error(err)
      }
    }
    loadFunctions()
    return () => { mounted = false }
  }, [formData.serviceId])

  return (
    <div className="container mx-auto py-8">
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Profile Header Card */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-lg font-bold">{initials}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle>{employee?.firstName} {employee?.lastName}</CardTitle>
                <CardDescription className="mt-1">
                  <Badge variant="outline" className="mt-2">{(employee as any)?.functionLabel}</Badge>
                </CardDescription>
              </div>
            </div>
            <div className="text-right text-sm">
              <p className="text-muted-foreground">Matricule: <span className="font-semibold">{employee.im}</span></p>
            </div>
          </CardHeader>
        </Card>

        {/* Personal Information Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Informations personnelles</CardTitle>
            {!isEditing && (
              <Button onClick={toggleEdit} variant="outline" size="sm">
                Modifier le profil
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="im">Matricule</Label>
                  <Input
                    id="im"
                    name="im"
                    value={formData.im}
                    onChange={(e) => setFormData(prev => ({ ...prev, im: formatMatricule(e.target.value) }))}
                    disabled={!isEditing}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sex">Sexe</Label>
                  <Select
                    value={formData.sex}
                    onValueChange={(value) => handleSelectChange("sex", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le sexe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M">Masculin</SelectItem>
                      <SelectItem value="F">Féminin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Names */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              {/* Birth Information */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date de naissance</Label>
                  <Input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="placeOfBirth">Lieu de naissance</Label>
                  <Input
                    id="placeOfBirth"
                    name="placeOfBirth"
                    value={formData.placeOfBirth}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yearOfBirth">Année de naissance</Label>
                  <Input
                    id="yearOfBirth"
                    name="yearOfBirth"
                    type="number"
                    value={formData.yearOfBirth}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail *</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: formatEmail(e.target.value) }))}
                    disabled={!isEditing}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: formatPhoneNumber(e.target.value) }))}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              {/* CIN Information */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cin">CIN</Label>
                  <Input
                    id="cin"
                    name="cin"
                    value={formData.cin}
                    onChange={(e) => setFormData(prev => ({ ...prev, cin: formatCIN(e.target.value) }))}
                    disabled={!isEditing}
                    placeholder="101 234 567 890"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cinDateIssue">Date de délivrance de la CIN</Label>
                  <Input
                    id="cinDateIssue"
                    name="cinDateIssue"
                    type="date"
                    value={formData.cinDateIssue}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cinPlaceIssue">Lieu de délivrance de la CIN</Label>
                  <Input
                    id="cinPlaceIssue"
                    name="cinPlaceIssue"
                    value={formData.cinPlaceIssue}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* CIN Duplicate Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cinDuplicate">Duplicata CIN</Label>
                  <Select
                    value={formData.cinDuplicate ? "yes" : "no"}
                    onValueChange={(value) => handleSelectChange("cinDuplicate", value === "yes")}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no">Non</SelectItem>
                      <SelectItem value="yes">Oui</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cinDuplicatePlace">Lieu de duplicata CIN</Label>
                  <Input
                    id="cinDuplicatePlace"
                    name="cinDuplicatePlace"
                    value={formData.cinDuplicatePlace || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Le cas échéant"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <Label htmlFor="address">Adresse</Label>
                <Textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  rows={3}
                  required
                />
              </div>

              {/* Location Information */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="locality">Localité</Label>
                  <Input
                    id="locality"
                    name="locality"
                    value={formData.locality}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Antananarivo"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="officeLocation">Localité bureau</Label>
                  <Input
                    id="officeLocation"
                    name="officeLocation"
                    value={formData.officeLocation}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Bâtiment A, Étage 3"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payrollLocation">Localité paie</Label>
                  <Input
                    id="payrollLocation"
                    name="payrollLocation"
                    value={formData.payrollLocation}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Bureau principal du Trésor"
                  />
                </div>
              </div>

              {/* Marital Status */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="maritalStatus">Situation matrimoniale</Label>
                  <Select
                    value={formData.maritalStatus}
                    onValueChange={(value) => handleSelectChange("maritalStatus", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner la situation matrimoniale" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Célibataire">Célibataire</SelectItem>
                      <SelectItem value="Marié(e)">Marié(e)</SelectItem>
                      <SelectItem value="Divorcé(e)">Divorcé(e)</SelectItem>
                      <SelectItem value="Veuf(ve)">Veuf(ve)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maritalStatusRef">Réf. situation matrimoniale</Label>
                  <Input
                    id="maritalStatusRef"
                    name="maritalStatusRef"
                    value={formData.maritalStatusRef || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="MAR-2024-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContact">Contact d'urgence</Label>
                  <Input
                    id="emergencyContact"
                    name="emergencyContact"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContact: formatPhoneNumber(e.target.value) }))}
                    disabled={!isEditing}
                    placeholder="Téléphone"
                  />
                </div>
              </div>

              {/* Spouse Information */}
              {formData.maritalStatus === "Marié(e)" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="spouseName">Nom du conjoint</Label>
                      <Input
                        id="spouseName"
                        name="spouseName"
                        value={formData.spouseName || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="spouseFunction">Fonction du conjoint</Label>
                      <Input
                        id="spouseFunction"
                        name="spouseFunction"
                        value={formData.spouseFunction || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="spouseMinistry">Ministère du conjoint</Label>
                    <Input
                      id="spouseMinistry"
                      name="spouseMinistry"
                      value={formData.spouseMinistry || ""}
                      onChange={handleInputChange}
                      disabled={!isEditing}
                    />
                  </div>
                </>
              )}

              {/* Children Information */}
              <div className="space-y-4">
                <Label>Enfants</Label>
                {formData.children.map((child, index) => (
                  <div key={index} className="grid grid-cols-4 gap-4 p-4 border rounded-lg">
                    <div className="space-y-2">
                      <Label>Nom</Label>
                      <Input
                        value={child.name}
                        onChange={(e) => handleChildrenChange(index, "name", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Sexe</Label>
                      <Select
                        value={child.sex}
                        onValueChange={(value) => handleChildrenChange(index, "sex", value)}
                        disabled={!isEditing}
                      >
                        <SelectTrigger>
                          <SelectValue />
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
                        value={child.dateOfBirth}
                        onChange={(e) => handleChildrenChange(index, "dateOfBirth", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Âge</Label>
                      <Input
                        type="number"
                        value={child.age}
                        onChange={(e) => handleChildrenChange(index, "age", e.target.value)}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Career Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hireDate">Date d'embauche *</Label>
                  <Input
                    id="hireDate"
                    name="hireDate"
                    type="date"
                    value={formData.hireDate}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="effectiveDate">Date d'effet *</Label>
                  <Input
                    id="effectiveDate"
                    name="effectiveDate"
                    type="date"
                    value={formData.effectiveDate}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="seniority">Ancienneté (ans)</Label>
                  <Input
                    id="seniority"
                    name="seniority"
                    type="number"
                    value={formData.seniority}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="corpsBD">Corps BD</Label>
                  <Input
                    id="corpsBD"
                    name="corpsBD"
                    value={formData.corpsBD}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Administration Générale"
                  />
                </div>
              </div>

              {/* Grade and Corps */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="grade">Grade</Label>
                  <Input
                    id="grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="index">Indice</Label>
                  <Input
                    id="index"
                    name="index"
                    type="number"
                    value={formData.index}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="corpsCode">Code du corps</Label>
                  <Input
                    id="corpsCode"
                    name="corpsCode"
                    value={formData.corpsCode}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* Diploma and Specializations */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="diploma">Diplôme</Label>
                  <Input
                    id="diploma"
                    name="diploma"
                    value={formData.diploma}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recruitmentDiploma">Diplôme de recrutement</Label>
                  <Input
                    id="recruitmentDiploma"
                    name="recruitmentDiploma"
                    value={formData.recruitmentDiploma}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {/* Specializations and Career Path */}
              <div className="space-y-2">
                <Label htmlFor="specializations">Spécialisations et/ou formation</Label>
                <Textarea
                  id="specializations"
                  name="specializations"
                  value={formData.specializations.join(", ")}
                  onChange={(e) => setFormData(prev => ({ ...prev, specializations: e.target.value.split(", ") }))}
                  disabled={!isEditing}
                  placeholder="Entrez les spécialisations, séparées par des virgules"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="careerPath">Parcours</Label>
                <Textarea
                  id="careerPath"
                  name="careerPath"
                  value={formData.careerPath}
                  onChange={handleInputChange}
                  disabled={!isEditing}
                  placeholder="Junior Admin → Senior Admin → Chef de département"
                  rows={2}
                />
              </div>

              {/* Languages and Honors */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="languages">Langues connues</Label>
                  <Input
                    id="languages"
                    name="languages"
                    value={formData.languages.join(", ")}
                    onChange={(e) => setFormData(prev => ({ ...prev, languages: e.target.value.split(", ") }))}
                    disabled={!isEditing}
                    placeholder="Français, Malgache, Anglais"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="honoraryDistinctions">Distinctions honorifiques</Label>
                  <Input
                    id="honoraryDistinctions"
                    name="honoraryDistinctions"
                    value={formData.honoraryDistinctions.join(", ")}
                    onChange={(e) => setFormData(prev => ({ ...prev, honoraryDistinctions: e.target.value.split(", ") }))}
                    disabled={!isEditing}
                    placeholder="Médaille de Mérite 2020"
                  />
                </div>
              </div>

              {/* Payment Information */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Mode de paiement</Label>
                  <Select
                    value={formData.paymentMethod}
                    onValueChange={(value) => handleSelectChange("paymentMethod", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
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
                  <Select
                    value={formData.bank}
                    onValueChange={(value) => handleSelectChange("bank", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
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
                <div className="space-y-2">
                  <Label htmlFor="augureAttachment">Rattachement sur Augure</Label>
                  <Input
                    id="augureAttachment"
                    name="augureAttachment"
                    value={formData.augureAttachment || ""}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    placeholder="Référence"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Statut</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => handleSelectChange("status", value)}
                  disabled={!isEditing}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Actif</SelectItem>
                    <SelectItem value="inactive">Inactif</SelectItem>
                    <SelectItem value="on_leave">En congé</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Organization Assignment */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="directionId">Direction *</Label>
                  <Select
                    value={formData.directionId}
                    onValueChange={(value) => handleSelectChange("directionId", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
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
                  <Label htmlFor="serviceId">Service *</Label>
                  <Select
                    value={formData.serviceId}
                    onValueChange={(value) => handleSelectChange("serviceId", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le service" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableServices.map((srv) => (
                        <SelectItem key={srv.id} value={srv.id}>
                          {srv.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="functionId">Fonction *</Label>
                  <Select
                    value={formData.functionId}
                    onValueChange={(value) => handleSelectChange("functionId", value)}
                    disabled={!isEditing}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner la fonction" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFunctions.map((fn) => (
                        <SelectItem key={fn.id} value={fn.id}>
                          {fn.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Action Buttons */}
              {isEditing && (
                <div className="flex gap-2 pt-4">
                  <Button type="submit">Enregistrer les modifications</Button>
                  <Button type="button" variant="outline" onClick={toggleEdit}>
                    Annuler
                  </Button>
                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
