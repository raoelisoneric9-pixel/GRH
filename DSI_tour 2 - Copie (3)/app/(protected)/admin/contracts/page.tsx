"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Mock data for contract types
const initialContractTypes = [
  { id: 1, name: "CDI", description: "Contrat à Durée Indéterminée", active: true },
  { id: 2, name: "CDD", description: "Contrat à Durée Déterminée", active: true },
  { id: 3, name: "Stage", description: "Contrat de stage", active: true },
  { id: 4, name: "Alternance", description: "Contrat en alternance", active: true },
  { id: 5, name: "Intérim", description: "Contrat d'intérim", active: false },
]

export default function ContractsPage() {
  const [contractTypes, setContractTypes] = useState(initialContractTypes)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingContract, setEditingContract] = useState<any>(null)
  const [formData, setFormData] = useState({ name: "", description: "" })
  const { toast } = useToast()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingContract) {
      // Update existing contract
      setContractTypes(prev =>
        prev.map(contract =>
          contract.id === editingContract.id
            ? { ...contract, name: formData.name, description: formData.description }
            : contract
        )
      )
      toast({
        title: "Type de contrat mis à jour",
        description: "Le type de contrat a été modifié avec succès.",
      })
    } else {
      // Add new contract
      const newContract = {
        id: Math.max(...contractTypes.map(c => c.id)) + 1,
        name: formData.name,
        description: formData.description,
        active: true,
      }
      setContractTypes(prev => [...prev, newContract])
      toast({
        title: "Type de contrat ajouté",
        description: "Le nouveau type de contrat a été créé avec succès.",
      })
    }

    setIsDialogOpen(false)
    setEditingContract(null)
    setFormData({ name: "", description: "" })
  }

  const handleEdit = (contract: any) => {
    setEditingContract(contract)
    setFormData({ name: contract.name, description: contract.description })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setContractTypes(prev => prev.filter(contract => contract.id !== id))
    toast({
      title: "Type de contrat supprimé",
      description: "Le type de contrat a été supprimé avec succès.",
    })
  }

  const toggleActive = (id: number) => {
    setContractTypes(prev =>
      prev.map(contract =>
        contract.id === id ? { ...contract, active: !contract.active } : contract
      )
    )
  }

  const openAddDialog = () => {
    setEditingContract(null)
    setFormData({ name: "", description: "" })
    setIsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Types de contrat</h1>
          <p className="text-muted-foreground">
            Gérez les différents types de contrat utilisés dans l'entreprise
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openAddDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau type de contrat
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingContract ? "Modifier le type de contrat" : "Ajouter un type de contrat"}
              </DialogTitle>
              <DialogDescription>
                {editingContract
                  ? "Modifiez les informations du type de contrat."
                  : "Créez un nouveau type de contrat pour l'entreprise."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Nom du contrat</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex: CDI, CDD, Stage..."
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Description du type de contrat"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">
                  {editingContract ? "Mettre à jour" : "Ajouter"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Types de contrat actifs
          </CardTitle>
          <CardDescription>
            Liste de tous les types de contrat configurés dans le système
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contractTypes.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">{contract.name}</TableCell>
                  <TableCell>{contract.description}</TableCell>
                  <TableCell>
                    <Badge variant={contract.active ? "default" : "secondary"}>
                      {contract.active ? "Actif" : "Inactif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleActive(contract.id)}
                      >
                        {contract.active ? "Désactiver" : "Activer"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(contract)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(contract.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
