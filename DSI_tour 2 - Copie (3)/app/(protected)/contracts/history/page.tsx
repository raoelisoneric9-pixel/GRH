"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Search, Eye } from "lucide-react"
import { mockContracts, mockEmployees, getEmployeeById } from "@/lib/mock-data"
import Link from "next/link"

export default function ContractHistoryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  // Get all contracts with employee information
  const contractsWithEmployee = mockContracts.map(contract => {
    const employee = getEmployeeById(contract.employeeId)
    return {
      ...contract,
      employeeName: employee ? `${employee.lastName} ${employee.firstName}` : "Employé inconnu",
      employeeIM: employee?.im || "",
      service: employee?.serviceLabel || "",
      function: employee?.functionLabel || "",
    }
  })

  // Filter contracts based on search and status
  const filteredContracts = contractsWithEmployee.filter(contract => {
    const matchesSearch =
      contract.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.employeeIM.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.type.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || contract.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-success/10 text-success border-success/20">Actif</Badge>
      case "expired":
        return <Badge variant="secondary">Expiré</Badge>
      case "terminated":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Terminé</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const getContractTypeLabel = (type: string) => {
    switch (type) {
      case "CDI":
        return "Contrat à Durée Indéterminée"
      case "CDD":
        return "Contrat à Durée Déterminée"
      case "Stage":
        return "Contrat de stage"
      case "Interim":
        return "Contrat d'intérim"
      default:
        return type
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Historique des Contrats</h1>
          <p className="text-muted-foreground">
            Consulter l'historique des contrats de tous les membres de l'équipe
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Rechercher par nom, IM ou type de contrat..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Filtrer par statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="expired">Expiré</SelectItem>
                <SelectItem value="terminated">Terminé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Contracts Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Contrats ({filteredContracts.length})
          </CardTitle>
          <CardDescription>
            Historique complet des contrats des employés
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employé</TableHead>
                  <TableHead>IM</TableHead>
                  <TableHead>Type de contrat</TableHead>
                  <TableHead>Date début</TableHead>
                  <TableHead>Date fin</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContracts.map((contract) => (
                  <TableRow key={contract.id}>
                    <TableCell className="font-medium">{contract.employeeName}</TableCell>
                    <TableCell>{contract.employeeIM}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{contract.type}</div>
                        <div className="text-xs text-muted-foreground">
                          {getContractTypeLabel(contract.type)}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{new Date(contract.startDate).toLocaleDateString("fr-FR")}</TableCell>
                    <TableCell>
                      {contract.endDate ? new Date(contract.endDate).toLocaleDateString("fr-FR") : "—"}
                    </TableCell>
                    <TableCell>{getStatusBadge(contract.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/employees/${contract.employeeId}`}>
                          <Eye className="h-4 w-4 mr-2" />
                          Voir profil
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredContracts.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Aucun contrat trouvé</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
