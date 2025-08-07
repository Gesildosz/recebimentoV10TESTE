"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { Vehicle } from "./vehicle-form"
import { cn } from "@/lib/utils" // Importar cn para usar classes condicionais
import { Eye } from 'lucide-react' // Importar o ícone Eye

interface VehicleListModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  vehicles: Vehicle[]
  onViewVehicleDetails: (vehicle: Vehicle) => void // NOVO: Callback para ver detalhes
}

export function VehicleListModal({ isOpen, onClose, title, vehicles, onViewVehicleDetails }: VehicleListModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">{title}</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          {vehicles.length === 0 ? (
            <p className="text-center text-muted-foreground">Nenhum veículo encontrado para esta categoria.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold text-foreground">Doca</TableHead>
                  <TableHead className="font-semibold text-foreground">Placa</TableHead>
                  <TableHead className="font-semibold text-foreground">Lacre</TableHead>
                  <TableHead className="font-semibold text-foreground">Temperatura</TableHead>
                  <TableHead className="font-semibold text-foreground">Tipo</TableHead>
                  <TableHead className="font-semibold text-foreground">Status</TableHead>
                  <TableHead className="font-semibold text-foreground">Agendamento</TableHead>
                  <TableHead className="text-right font-semibold text-foreground">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {vehicles.map((vehicle, index) => (
                  <TableRow
                    key={vehicle.id}
                    className={cn(
                      "transition-colors duration-200",
                      index % 2 === 0 ? "bg-background" : "bg-card", // Alternar entre background e card
                      "hover:bg-muted" // Cor de hover que se adapta
                    )}
                  >
                    <TableCell className="text-foreground">{vehicle.doca}</TableCell>
                    <TableCell className="text-foreground">{vehicle.placa}</TableCell>
                    <TableCell className="text-foreground">{vehicle.lacre}</TableCell>
                    <TableCell className="text-foreground">{vehicle.temperatura}</TableCell>
                    <TableCell className="text-foreground">{vehicle.tipo}</TableCell>
                    <TableCell className="text-foreground">{vehicle.status}</TableCell>
                    <TableCell className="text-foreground">{format(vehicle.agendamento, "dd/MM/yyyy")}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => onViewVehicleDetails(vehicle)} className="flex items-center gap-1">
                        <Eye className="h-4 w-4" /> Ver Detalhes
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>Fechar</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
