"use client"

import { useState, useMemo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { ArrowUpDown, Edit, Trash2, Download, History } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { exportToCsv } from "@/utils/exportData"
import { Document } from "@/types/document"
import { Vehicle, Occurrence } from "@/types/vehicle"
import { ViewOccurrenceModal } from "./view-occurrence-modal"

interface VehicleTableProps {
  vehicles: Vehicle[]
  occurrences: Occurrence[]
  onEditVehicle: (vehicle: Vehicle) => void
  onDeleteVehicle: (vehicleId: string) => void
  allDocuments: Document[];
  onViewVehicleHistory: (vehicle: Vehicle) => void;
}

export function VehicleTable({ vehicles, occurrences, onEditVehicle, onDeleteVehicle, allDocuments, onViewVehicleHistory }: VehicleTableProps) {
  const [isViewOccurrenceModalOpen, setIsViewOccurrenceModalOpen] = useState(false)
  const [selectedOccurrence, setSelectedOccurrence] = useState<Occurrence | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterDoca, setFilterDoca] = useState("all")
  const [filterTipo, setFilterTipo] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [sortColumn, setSortColumn] = useState<keyof Vehicle | null>(null)
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')

  const handleViewOccurrence = (vehicleId: string) => {
    const occurrence = occurrences.find(occ => occ.vehicleId === vehicleId)
    if (occurrence) {
      setSelectedOccurrence(occurrence)
      setIsViewOccurrenceModalOpen(true)
    }
  }

  const handleSort = (column: keyof Vehicle) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const filteredAndSortedVehicles = useMemo(() => {
    let filtered = vehicles

    // Pesquisa
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(vehicle =>
        vehicle.placa.toLowerCase().includes(lowerCaseSearchTerm) ||
        vehicle.doca?.toLowerCase().includes(lowerCaseSearchTerm) ||
        vehicle.lacre?.toLowerCase().includes(lowerCaseSearchTerm) ||
        vehicle.temperatura?.toLowerCase().includes(lowerCaseSearchTerm) ||
        vehicle.tipo.toLowerCase().includes(lowerCaseSearchTerm) ||
        vehicle.status.toLowerCase().includes(lowerCaseSearchTerm)
      )
    }

    // Filters
    if (filterDoca !== "all") {
      filtered = filtered.filter(vehicle => vehicle.doca === filterDoca)
    }
    if (filterTipo !== "all")
      filtered = filtered.filter(vehicle => vehicle.tipo === filterTipo)
    if (filterStatus !== "all")
      filtered = filtered.filter(vehicle => vehicle.status === filterStatus)

    // Sorting
    if (sortColumn) {
      filtered.sort((a, b) => {
        const aValue = a[sortColumn]
        const bValue = b[sortColumn]

        if (typeof aValue === 'string' && typeof bValue === 'string') {
          return sortDirection === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
        }
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
        }
        if (aValue instanceof Date && bValue instanceof Date) {
          return sortDirection === 'asc' ? aValue.getTime() - bValue.getTime() : bValue.getTime() - aValue.getTime()
        }
        return 0
      })
    }

    return filtered
  }, [vehicles, searchTerm, filterDoca, filterTipo, filterStatus, sortColumn, sortDirection])

  const handleExportCsv = () => {
    exportToCsv(filteredAndSortedVehicles, 'veiculos_export.csv');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-foreground">Status da Visão dos Veículos</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
          <Input
            placeholder="Pesquisar por Placa, Doca, Lacre, Temperatura, Tipo ou Status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
          <Select value={filterDoca} onValueChange={setFilterDoca}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por Doca" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as Docas</SelectItem>
              {Array.from({ length: 50 }, (_, i) => (
                <SelectItem key={i + 1} value={String(i + 1).padStart(2, '0')}>
                  Doca {String(i + 1).padStart(2, '0')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterTipo} onValueChange={setFilterTipo}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Tipos</SelectItem>
              <SelectItem value="Resfriado">Resfriado</SelectItem>
              <SelectItem value="Congelado">Congelado</SelectItem>
              <SelectItem value="Mista">Mista</SelectItem>
              <SelectItem value="Seca">Seca</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="Em-Descarga">Em-Descarga</SelectItem>
              <SelectItem value="Pátio">Pátio</SelectItem>
              <SelectItem value="Finalizado">Finalizado</SelectItem>
            </SelectContent>
          </Select>
          {(searchTerm || filterDoca !== "all" || filterTipo !== "all" || filterStatus !== "all") && (
            <Button variant="outline" onClick={() => {
              setSearchTerm("");
              setFilterDoca("all");
              setFilterTipo("all");
              setFilterStatus("all");
            }}>
              Limpar Filtros
            </Button>
          )}
          <Button variant="outline" onClick={handleExportCsv} className="flex items-center gap-2">
            <Download className="h-4 w-4" /> Exportar CSV
          </Button>
        </div>

        <div className="w-full overflow-auto rounded-lg shadow-md border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('doca')}>Doca {sortColumn === 'doca' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('placa')}>Placa {sortColumn === 'placa' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('lacre')}>Lacre {sortColumn === 'lacre' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('temperatura')}>Temperatura {sortColumn === 'temperatura' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('tipo')}>Tipo {sortColumn === 'tipo' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('status')}>Status {sortColumn === 'status' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="font-semibold text-foreground cursor-pointer" onClick={() => handleSort('agendamento')}>Agendamento {sortColumn === 'agendamento' && <ArrowUpDown className={cn("inline-block ml-1 h-4 w-4", sortDirection === 'desc' && 'rotate-180')} />}</TableHead>
                <TableHead className="text-right font-semibold text-foreground">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedVehicles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    Nenhum veículo encontrado com os critérios de pesquisa/filtro.
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedVehicles.map((vehicle, index) => {
                  const hasOccurrence = occurrences.some(occ => occ.vehicleId === vehicle.id)
                  return (
                    <TableRow
                      key={vehicle.id}
                      className={cn(
                        "transition-colors duration-200",
                        index % 2 === 0 ? "bg-background" : "bg-card",
                        hasOccurrence && "border-b-2 border-red-500",
                        "hover:bg-muted"
                      )}>
                      <TableCell className="text-foreground">{vehicle.doca}</TableCell>
                      <TableCell className="text-foreground">{vehicle.placa}</TableCell>
                      <TableCell className="text-foreground">{vehicle.lacre}</TableCell>
                      <TableCell className="text-foreground">{vehicle.temperatura}</TableCell>
                      <TableCell className="text-foreground">{vehicle.tipo}</TableCell>
                      <TableCell className="text-foreground">{vehicle.status}</TableCell>
                      <TableCell className="text-foreground">{format(vehicle.agendamento, "dd/MM/yyyy")}</TableCell>
                      <TableCell className="text-right flex gap-2 justify-end">
                        {hasOccurrence && (
                          <Button variant="outline" size="sm" onClick={() => handleViewOccurrence(vehicle.id)} className="text-primary hover:text-primary/90 border-primary hover:border-primary/90">
                            Ver Ocorrência
                          </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={() => onViewVehicleHistory(vehicle)} className="text-blue-600 hover:text-blue-700 border-blue-600 hover:border-blue-700">
                          <History className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => onEditVehicle(vehicle)} className="text-accent hover:text-accent/90 border-accent hover:border-accent/90">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => onDeleteVehicle(vehicle.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {selectedOccurrence && (
        <ViewOccurrenceModal
          isOpen={isViewOccurrenceModalOpen}
          onClose={() => setIsViewOccurrenceModalOpen(false)}
          occurrence={selectedOccurrence}
          allDocuments={allDocuments}
        />
      )}
    </Card>
  )
}
