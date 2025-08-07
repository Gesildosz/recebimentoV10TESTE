"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Vehicle, VehicleHistoryEntry, Occurrence } from "@/types/vehicle"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { cn } from "@/lib/utils"
import { History, Truck, Calendar, AlertTriangle, Info, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface VehicleHistoryModalProps {
  isOpen: boolean
  onClose: () => void
  vehicle: Vehicle | null
  occurrences: Occurrence[] // Para exibir detalhes da ocorrência no histórico
  onViewOccurrence: (occurrence: Occurrence) => void // Para abrir o modal de ocorrência
}

export function VehicleHistoryModal({ isOpen, onClose, vehicle, occurrences, onViewOccurrence }: VehicleHistoryModalProps) {
  if (!vehicle || !vehicle.history || vehicle.history.length === 0) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
              <History className="h-6 w-6" /> Histórico do Veículo: {vehicle?.placa || 'N/A'}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center text-muted-foreground">
            Nenhum histórico disponível para este veículo.
          </div>
          <DialogFooter className="flex justify-end pt-4">
            <Button onClick={onClose}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  const getStatusColorClass = (status: Vehicle['status']) => {
    switch (status) {
      case 'Em-Descarga': return 'text-blue-600 bg-blue-50 dark:bg-blue-900 dark:text-blue-200';
      case 'Pátio': return 'text-red-600 bg-red-50 dark:bg-red-900 dark:text-red-200';
      case 'Finalizado': return 'text-green-600 bg-green-50 dark:bg-green-900 dark:text-green-200';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getHistoryIcon = (entry: VehicleHistoryEntry) => {
    if (entry.occurrenceId) return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    switch (entry.status) {
      case 'Em-Descarga': return <Truck className="h-4 w-4 text-blue-500" />;
      case 'Pátio': return <Calendar className="h-4 w-4 text-red-500" />;
      case 'Finalizado': return <CheckCircle className="h-4 w-4 text-green-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const sortedHistory = vehicle.history.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
            <History className="h-6 w-6" /> Histórico do Veículo: {vehicle.placa}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">ID: {vehicle.id}</p>
        </DialogHeader>
        <div className="py-4">
          {/* Table for larger screens */}
          <div className="w-full overflow-auto rounded-lg shadow-md border hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold text-foreground">Data/Hora</TableHead>
                  <TableHead className="font-semibold text-foreground">Status</TableHead>
                  <TableHead className="font-semibold text-foreground">Doca</TableHead>
                  <TableHead className="font-semibold text-foreground">Detalhes</TableHead>
                  <TableHead className="text-right font-semibold text-foreground">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedHistory.map((entry, index) => {
                    const relatedOccurrence = entry.occurrenceId ? occurrences.find(occ => occ.id === entry.occurrenceId) : null;
                    return (
                      <TableRow key={index} className={cn("transition-colors duration-200", index % 2 === 0 ? "bg-background" : "bg-card", "hover:bg-muted")}>
                        <TableCell className="text-foreground">
                          <div className="flex items-center gap-2">
                            {getHistoryIcon(entry)}
                            {format(entry.timestamp, "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColorClass(entry.status))}>
                            {entry.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-foreground">{entry.doca || 'N/A'}</TableCell>
                        <TableCell className="text-right">
                          {relatedOccurrence && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => onViewOccurrence(relatedOccurrence)}
                              className="text-primary hover:text-primary/90 border-primary hover:border-primary/90"
                            >
                              Ver Ocorrência
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </div>

          {/* Stacked cards for smaller screens */}
          <div className="md:hidden space-y-4">
            {sortedHistory.map((entry, index) => {
              const relatedOccurrence = entry.occurrenceId ? occurrences.find(occ => occ.id === entry.occurrenceId) : null;
              return (
                <Card key={index} className="shadow-md border">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {getHistoryIcon(entry)}
                      {format(entry.timestamp, "dd/MM/yyyy HH:mm:ss", { locale: ptBR })}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-muted-foreground">Status:</span>
                      <span className={cn("px-2 py-1 rounded-full text-xs font-medium", getStatusColorClass(entry.status))}>
                        {entry.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-muted-foreground">Doca:</span>
                      <span className="text-foreground">{entry.doca || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="font-medium text-muted-foreground block mb-1">Detalhes:</span>
                      <span className="text-foreground">{entry.details || 'N/A'}</span>
                    </div>
                    {relatedOccurrence && (
                      <div className="pt-2 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewOccurrence(relatedOccurrence)}
                          className="text-primary hover:text-primary/90 border-primary hover:border-primary/90 w-full"
                        >
                          Ver Ocorrência
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
        <DialogFooter className="flex justify-end pt-4">
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
