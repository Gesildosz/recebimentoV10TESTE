"use client"

import React, { useState, useMemo } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Vehicle } from "./vehicle-form"
import { format } from "date-fns"
import { Search, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VehicleSelectionModalProps {
  isOpen: boolean
  onClose: () => void
  vehicles: Vehicle[]
  onSelectVehicle: (vehicle: Vehicle) => void
}

export function VehicleSelectionModal({ isOpen, onClose, vehicles, onSelectVehicle }: VehicleSelectionModalProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const filteredVehicles = useMemo(() => {
    if (!searchTerm) {
      return vehicles
    }
    return vehicles.filter(vehicle =>
      vehicle.placa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.doca.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.tipo.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [vehicles, searchTerm])

  const handleSelect = (vehicle: Vehicle) => {
    onSelectVehicle(vehicle)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto bg-background text-foreground"> {/* Adicionado bg-background e text-foreground */}
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Selecionar Veículo para Ocorrência</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por Placa, Doca, Status ou Tipo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 text-foreground" // Adicionado text-foreground
            />
          </div>

          {filteredVehicles.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum veículo encontrado com os critérios de pesquisa.</p>
          ) : (
            <div className="w-full overflow-auto rounded-lg shadow-md border border-border"> {/* Adicionado border-border */}
              <Table>
                <TableHeader>
                  {/* Garantindo que TableRow e TableHead estejam na mesma linha ou adjacentes */}
                  <TableRow className="bg-muted/50"><TableHead className="font-semibold text-foreground">Doca</TableHead><TableHead className="font-semibold text-foreground">Placa</TableHead><TableHead className="font-semibold text-foreground">Tipo</TableHead><TableHead className="font-semibold text-foreground">Status</TableHead><TableHead className="font-semibold text-foreground">Agendamento</TableHead><TableHead className="text-right font-semibold text-foreground">Ações</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVehicles.map((vehicle, index) => (
                    <TableRow
                      key={vehicle.id}
                      className={cn(
                        "transition-colors duration-200",
                        index % 2 === 0 ? "bg-background" : "bg-card",
                        "hover:bg-muted"
                      )}
                    >
                      {/* Garantindo que TableCell estejam na mesma linha ou adjacentes */}
                      <TableCell className="text-foreground">{vehicle.doca}</TableCell><TableCell className="text-foreground">{vehicle.placa}</TableCell><TableCell className="text-foreground">{vehicle.tipo}</TableCell><TableCell className="text-foreground">{vehicle.status}</TableCell><TableCell className="text-foreground">{format(vehicle.agendamento, "dd/MM/yyyy")}</TableCell><TableCell className="text-right">
                        <Button size="sm" onClick={() => handleSelect(vehicle)} className="flex items-center gap-1">
                          <Check className="h-4 w-4" /> Selecionar
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>Fechar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
