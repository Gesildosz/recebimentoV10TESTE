"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Vehicle, Occurrence } from "@/types/vehicle"
import { Document } from "@/types/document"
import { format } from "date-fns"
import { FileText, Truck, Calendar, Tag, Thermometer, Package, CheckCircle, AlertTriangle, History } from 'lucide-react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { generatePdfFromElement } from "@/utils/pdfGenerator"
import { cn } from "@/lib/utils"

interface ViewVehicleModalProps {
  isOpen: boolean
  onClose: () => void
  vehicle: Vehicle | null
  allDocuments: Document[]
  occurrences: Occurrence[]
  onViewOccurrence: (occurrence: Occurrence) => void
  onViewVehicleHistory: (vehicle: Vehicle) => void;
}

export function ViewVehicleModal({ isOpen, onClose, vehicle, allDocuments, occurrences, onViewOccurrence, onViewVehicleHistory }: ViewVehicleModalProps) {
  if (!vehicle) return null

  const vehicleDocuments = allDocuments.filter(doc => doc.recordId === vehicle.id && doc.recordType === 'vehicle')
  const relatedOccurrences = occurrences.filter(occ => occ.vehicleId === vehicle.id)
  const generationDate = format(new Date(), "dd/MM/yyyy HH:mm:ss");

  const handleGeneratePdf = () => {
    console.log("[ViewVehicleModal] Botão 'Gerar PDF' clicado.");
    if (vehicle) {
      generatePdfFromElement('view-vehicle-modal-content', `detalhes_veiculo_${vehicle.placa}.pdf`);
    }
  };

  const getStatusColorClass = (status: Vehicle['status']) => {
    switch (status) {
      case 'Em-Descarga': return 'text-blue-600 bg-blue-50 dark:bg-blue-900 dark:text-blue-200';
      case 'Pátio': return 'text-red-600 bg-red-50 dark:bg-red-900 dark:text-red-200';
      case 'Finalizado': return 'text-green-600 bg-green-50 dark:bg-green-900 dark:text-green-200';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Detalhes do Veículo: {vehicle.placa}</DialogTitle>
        </DialogHeader>
        <div id="view-vehicle-modal-content" className="grid gap-6 py-4 p-6 bg-white dark:bg-gray-900 text-foreground">
          <h2 className="text-3xl font-extrabold text-center mb-6 text-foreground">Relatório Detalhado do Veículo</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Truck className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Placa</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.placa}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Truck className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Doca</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.doca}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Tag className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Lacre</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.lacre}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Thermometer className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Temperatura</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.temperatura}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Package className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Tipo</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.tipo}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Agendamento</p>
                <p className="font-semibold text-foreground text-lg">{format(vehicle.agendamento, "dd/MM/yyyy")}</p>
              </div>
            </div>
            <div className={cn("flex items-center gap-2 p-3 rounded-md", getStatusColorClass(vehicle.status))}>
              <CheckCircle className="h-5 w-5" />
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.status}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-md bg-muted/50">
              <Tag className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">ID do Veículo</p>
                <p className="font-semibold text-foreground text-lg">{vehicle.id}</p>
              </div>
            </div>
          </div>

          {vehicleDocuments.length > 0 && (
            <div className="mt-4 space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Documentos Anexados</h3>
              <ul className="space-y-1 text-base">
                {vehicleDocuments.map((doc) => (
                  <li key={doc.id} className="flex items-center gap-2 bg-muted p-2 rounded-md shadow-sm">
                    <FileText className="h-5 w-5 text-blue-500" />
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">
                      {doc.filename}
                    </a>
                    <span className="text-muted-foreground text-sm">({(doc.fileSize / 1024).toFixed(2)} KB)</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedOccurrences.length > 0 && (
            <div className="mt-4 space-y-2">
              <h3 className="text-xl font-semibold text-foreground">Ocorrências Relacionadas</h3>
              <div className="w-full overflow-auto rounded-lg shadow-md border">
                <Table className="min-w-full divide-y divide-border">
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold text-foreground py-3 px-4">Tipo</TableHead>
                      <TableHead className="font-semibold text-foreground py-3 px-4">Data Registro</TableHead>
                      <TableHead className="font-semibold text-foreground py-3 px-4">Peso Total (kg)</TableHead>
                      <TableHead className="text-right font-semibold text-foreground py-3 px-4">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-border">
                    {relatedOccurrences.map((occ, index) => (
                      <TableRow key={occ.id} className={cn("transition-colors duration-200", index % 2 === 0 ? "bg-background" : "bg-card", "hover:bg-muted")}>
                        <TableCell className="py-2 px-4 text-foreground">{occ.tipoOcorrencia}</TableCell>
                        <TableCell className="py-2 px-4 text-foreground">{format(occ.registroData, "dd/MM/yyyy HH:mm")}</TableCell>
                        <TableCell className="py-2 px-4 text-foreground">{occ.pesoTotalGeral.toFixed(2)}</TableCell>
                        <TableCell className="text-right py-2 px-4">
                          <Button variant="outline" size="sm" onClick={() => onViewOccurrence(occ)} className="text-primary hover:text-primary/90 border-primary hover:border-primary/90">
                            Ver Detalhes
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          <div className="text-sm text-muted-foreground mt-8 text-center">
            Gerado em: {generationDate}
          </div>
        </div>
        <DialogFooter className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={handleGeneratePdf} className="border-blue-600 text-blue-600 hover:bg-blue-50">
            Gerar PDF
          </Button>
          <Button type="button" onClick={() => onViewVehicleHistory(vehicle)} className="bg-blue-600 hover:bg-blue-700">
            <History className="mr-2 h-4 w-4" /> Ver Histórico
          </Button>
          <Button type="button" onClick={onClose} className="bg-blue-600 hover:bg-blue-700">Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
