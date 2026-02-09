"use client"

import type React from "react"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Edit,
  Download,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building2,
  Briefcase,
  GraduationCap,
  Users,
  FileText,
  QrCode,
  MoreHorizontal,
  Trash2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { getEmployeeById, mockDocuments, getContractsByEmployee } from "@/lib/mock-data"
import { QRCodeGenerator } from "@/components/qr-code-generator"
import { toast } from "sonner"

interface InfoRowProps {
  label: string
  value: string | number | undefined | null
  className?: string
}

function InfoRow({ label, value, className }: InfoRowProps) {
  return (
    <div className={`flex flex-col gap-0.5 ${className}`}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{value || "—"}</span>
    </div>
  )
}

function InfoGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{children}</div>
}

export default function EmployeeProfilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [qrToken, setQrToken] = useState<string | undefined>(undefined)

  const employee = getEmployeeById(id)

  // Initialize qrToken from employee data
  const currentQrToken = qrToken || employee?.qrCodeToken

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <p className="text-muted-foreground">Employee not found</p>
        <Button asChild>
          <Link href="/employees">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Employees
          </Link>
        </Button>
      </div>
    )
  }

  const employeeDocuments = mockDocuments.filter((doc) => doc.employeeId === id)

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

  const handleDelete = () => {
    toast.success("Employé supprimé", {
      description: "L'enregistrement de l'employé a été supprimé.",
    })
    router.push("/employees")
  }

  const handleRegenerateQR = () => {
    const newToken = `EMP-${employee.im}-${Date.now().toString(36).toUpperCase()}`
    setQrToken(newToken)
    toast.success("Token QR régénéré", {
      description: "Un nouveau code QR a été généré pour cet employé.",
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/employees">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Fiche Employé</h1>
            <p className="text-muted-foreground">Consulter et gérer les informations de l'employé</p>
          </div>
        </div>
        <div className="flex gap-2 ml-12 sm:ml-0">
          <Button variant="outline" asChild>
            <Link href={`/employees/${id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Modifier
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Download className="mr-2 h-4 w-4" />
                Exporter PDF
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => setShowDeleteDialog(true)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer l'employé
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex flex-col items-center gap-4">
              <Avatar className="h-28 w-28">
                <AvatarImage src={employee.profilePhoto || "/placeholder.svg"} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                  {getInitials(employee.firstName, employee.lastName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-center gap-2">
                <QRCodeGenerator
                  value={currentQrToken || ""}
                  employeeName={`${employee.lastName} ${employee.firstName}`}
                  employeeIM={employee.im}
                  size={150}
                  showDownload={true}
                  showRegenerate={true}
                  isAdmin={true}
                  onRegenerate={handleRegenerateQR}
                />
              </div>
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <h2 className="text-xl font-semibold">
                  {employee.lastName} {employee.firstName}
                </h2>
                {getStatusBadge(employee.status)}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4" />
                  {employee.functionLabel}
                </span>
                <span className="flex items-center gap-1">
                  <Building2 className="h-4 w-4" />
                  {employee.serviceLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${employee.email}`} className="hover:underline">
                    {employee.email}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a href={`tel:${employee.phone}`} className="hover:underline">
                    {employee.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{employee.officeLocation}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="font-mono">
                  IM: {employee.im}
                </Badge>
                <Badge variant="outline">Grade: {employee.grade}</Badge>
                <Badge variant="outline">Indice: {employee.index}</Badge>
                <Badge variant="outline">
                  <Calendar className="mr-1 h-3 w-3" />
                  Embauché: {new Date(employee.hireDate).toLocaleDateString("fr-FR")}
                </Badge>
                <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20">
                  Retraite: {employee.retirementYear}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="personal" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 h-auto">
          <TabsTrigger value="personal" className="text-xs sm:text-sm">
            Personnel
          </TabsTrigger>
          <TabsTrigger value="family" className="text-xs sm:text-sm">
            Famille
          </TabsTrigger>
          <TabsTrigger value="career" className="text-xs sm:text-sm">
            Carrière
          </TabsTrigger>
          <TabsTrigger value="assignment" className="text-xs sm:text-sm">
            Affectation
          </TabsTrigger>
          <TabsTrigger value="contracts" className="text-xs sm:text-sm">
            Contrats
          </TabsTrigger>
          <TabsTrigger value="documents" className="text-xs sm:text-sm">
            Documents
          </TabsTrigger>
        </TabsList>

        {/* Personal Information Tab */}
        <TabsContent value="personal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Informations Personnelles
              </CardTitle>
              <CardDescription>Détails personnels et identification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 border rounded-lg bg-muted/30">
                <h4 className="text-sm font-medium mb-4 flex items-center gap-2">
                  <QrCode className="h-4 w-4" />
                  Badge QR de Pointage
                </h4>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <QRCodeGenerator
                    value={currentQrToken || ""}
                    employeeName={`${employee.lastName} ${employee.firstName}`}
                    employeeIM={employee.im}
                    size={180}
                    showDownload={true}
                    showRegenerate={true}
                    isAdmin={true}
                    onRegenerate={handleRegenerateQR}
                  />
                  <div className="space-y-2 text-sm">
                    <p className="text-muted-foreground">
                      Ce QR code permet à l'employé de pointer son entrée et sa sortie.
                    </p>
                    <p className="text-muted-foreground">
                      <strong>Token:</strong>{" "}
                      <code className="px-1 py-0.5 bg-muted rounded text-xs">{currentQrToken || "Non généré"}</code>
                    </p>
                    <p className="text-muted-foreground">
                      Imprimez ce QR code sur le badge de l'employé pour faciliter le pointage.
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Identité</h4>
                <InfoGrid>
                  <InfoRow label="IM (Matricule)" value={employee.im} />
                  <InfoRow label="Nom" value={employee.lastName} />
                  <InfoRow label="Prénom" value={employee.firstName} />
                  <InfoRow label="Sexe" value={employee.sex === "M" ? "Masculin" : "Féminin"} />
                  <InfoRow label="Genre" value={employee.gender} />
                  <InfoRow
                    label="Date de naissance"
                    value={new Date(employee.dateOfBirth).toLocaleDateString("fr-FR")}
                  />
                  <InfoRow label="Âge" value={`${employee.age} ans`} />
                  <InfoRow label="Classe d'âge" value={employee.ageGroup} />
                  <InfoRow label="Année de naissance" value={employee.yearOfBirth} />
                  <InfoRow label="Lieu de naissance" value={employee.placeOfBirth} />
                  <InfoRow label="Année de retraite" value={employee.retirementYear} />
                </InfoGrid>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Carte d'Identité Nationale (CIN)</h4>
                <InfoGrid>
                  <InfoRow label="Numéro CIN" value={employee.cin} />
                  <InfoRow
                    label="Date de délivrance"
                    value={new Date(employee.cinDateIssue).toLocaleDateString("fr-FR")}
                  />
                  <InfoRow label="Lieu de délivrance" value={employee.cinPlaceIssue} />
                  <InfoRow label="Duplicata" value={employee.cinDuplicate ? "Oui" : "Non"} />
                  {employee.cinDuplicate && <InfoRow label="Lieu du duplicata" value={employee.cinDuplicatePlace} />}
                </InfoGrid>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Contact & Localisation</h4>
                <InfoGrid>
                  <InfoRow label="Adresse complète" value={employee.address} className="sm:col-span-2" />
                  <InfoRow label="Téléphone" value={employee.phone} />
                  <InfoRow label="Email" value={employee.email} />
                  <InfoRow label="Localité" value={employee.locality} />
                  <InfoRow label="Localité bureau" value={employee.officeLocation} />
                  <InfoRow label="Localité paie" value={employee.payrollLocation} />
                </InfoGrid>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Family Situation Tab */}
        <TabsContent value="family" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Situation Familiale
              </CardTitle>
              <CardDescription>État civil, conjoint et enfants</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">État Civil</h4>
                <InfoGrid>
                  <InfoRow label="Situation matrimoniale" value={employee.maritalStatus} />
                  <InfoRow label="Référence" value={employee.maritalStatusRef} />
                </InfoGrid>
              </div>

              {(employee.spouseName || employee.spouseFunction) && (
                <>
                  <Separator />
                  <div>
                    <h4 className="text-sm font-medium mb-3 text-muted-foreground">Informations Conjoint</h4>
                    <InfoGrid>
                      <InfoRow label="Nom du conjoint" value={employee.spouseName} />
                      <InfoRow label="Fonction du conjoint" value={employee.spouseFunction} />
                      <InfoRow label="Ministère d'origine du conjoint" value={employee.spouseMinistry} />
                    </InfoGrid>
                  </div>
                </>
              )}

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Enfants ({employee.children.length})</h4>
                {employee.children.length > 0 ? (
                  <div className="rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nom de l'enfant</TableHead>
                          <TableHead>Sexe</TableHead>
                          <TableHead>Date de naissance</TableHead>
                          <TableHead>Âge</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {employee.children.map((child, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{child.name}</TableCell>
                            <TableCell>{child.sex === "M" ? "Masculin" : "Féminin"}</TableCell>
                            <TableCell>{new Date(child.dateOfBirth).toLocaleDateString("fr-FR")}</TableCell>
                            <TableCell>{child.age} ans</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Aucun enfant enregistré</p>
                )}
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Contact d'Urgence</h4>
                <InfoRow label="Personne à contacter en cas d'urgence" value={employee.emergencyContact} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Career & Administrative Tab */}
        <TabsContent value="career" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <GraduationCap className="h-5 w-5" />
                Carrière & Administration
              </CardTitle>
              <CardDescription>Détails professionnels, qualifications et données administratives</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Détails d'Emploi</h4>
                <InfoGrid>
                  <InfoRow label="Date d'embauche" value={new Date(employee.hireDate).toLocaleDateString("fr-FR")} />
                  <InfoRow label="Ancienneté" value={`${employee.seniority} ans`} />
                  <InfoRow label="Date d'effet" value={new Date(employee.effectiveDate).toLocaleDateString("fr-FR")} />
                  <InfoRow label="Dernière situation" value={employee.latestSituation} />
                </InfoGrid>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Grade & Classification</h4>
                <InfoGrid>
                  <InfoRow label="Grade" value={employee.grade} />
                  <InfoRow label="Indice" value={employee.index} />
                  <InfoRow label="Code corps" value={employee.corpsCode} />
                  <InfoRow label="Corps BD" value={employee.corpsBD} />
                  <InfoRow label="Catégorie d'accueil" value={employee.welcomeCategory} />
                  <InfoRow label="Catégorie ODE" value={employee.odeCategory} />
                  <InfoRow label="Chapitre" value={employee.chapter} />
                  <InfoRow label="SOA" value={employee.soa} />
                </InfoGrid>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Formation & Qualifications</h4>
                <InfoGrid>
                  <InfoRow label="Diplôme" value={employee.diploma} />
                  <InfoRow label="Diplôme de recrutement" value={employee.recruitmentDiploma} />
                  <InfoRow
                    label="Spécialisations et/ou formation"
                    value={employee.specializations.join(", ")}
                    className="sm:col-span-2"
                  />
                  <InfoRow label="Parcours" value={employee.careerPath} className="sm:col-span-2" />
                  <InfoRow label="Langues connues" value={employee.languages.join(", ")} />
                </InfoGrid>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Informations Supplémentaires</h4>
                <InfoGrid>
                  <InfoRow label="Distinctions honorifiques" value={employee.honoraryDistinctions.join(", ")} />
                  <InfoRow label="Mode de paiement" value={employee.paymentMethod} />
                  <InfoRow label="Banque" value={employee.bank} />
                  <InfoRow label="Rattachement sur AUGURE" value={employee.augureAttachment} />
                </InfoGrid>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Current Assignment Tab */}
        <TabsContent value="assignment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Affectation Actuelle
              </CardTitle>
              <CardDescription>Direction, service et fonction actuels</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-3">
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="text-xs text-muted-foreground mb-1">Direction</div>
                  <div className="font-medium">{employee.directionLabel}</div>
                </div>
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="text-xs text-muted-foreground mb-1">Service</div>
                  <div className="font-medium">{employee.serviceLabel}</div>
                </div>
                <div className="p-4 rounded-lg border bg-muted/30">
                  <div className="text-xs text-muted-foreground mb-1">Fonction</div>
                  <div className="font-medium">{employee.functionLabel}</div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-sm font-medium mb-3 text-muted-foreground">Localisation</h4>
                <InfoGrid>
                  <InfoRow label="Bureau" value={employee.officeLocation} />
                  <InfoRow label="Localité paie" value={employee.payrollLocation} />
                </InfoGrid>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contracts Tab */}
        <TabsContent value="contracts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Historique des Contrats
              </CardTitle>
              <CardDescription>Tous les contrats associés à cet employé</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Date début</TableHead>
                      <TableHead>Date fin</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">CDI</TableCell>
                      <TableCell>{new Date(employee.hireDate).toLocaleDateString("fr-FR")}</TableCell>
                      <TableCell>—</TableCell>
                      <TableCell>
                        <Badge className="bg-success/10 text-success border-success/20">Actif</Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Documents RH
              </CardTitle>
              <CardDescription>Documents associés à cet employé</CardDescription>
            </CardHeader>
            <CardContent>
              {employeeDocuments.length > 0 ? (
                <div className="rounded-lg border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nom du fichier</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Date d'upload</TableHead>
                        <TableHead>Taille</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {employeeDocuments.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell className="font-medium">{doc.fileName}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {doc.type}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(doc.uploadDate).toLocaleDateString("fr-FR")}</TableCell>
                          <TableCell>{doc.size}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="sm">
                              <Download className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">Aucun document pour cet employé</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Cela supprimera définitivement l'enregistrement de l'employé{" "}
              <strong>
                {employee.lastName} {employee.firstName}
              </strong>{" "}
              et toutes les données associées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
