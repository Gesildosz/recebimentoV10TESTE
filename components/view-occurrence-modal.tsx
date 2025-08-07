"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Occurrence } from "@/types/vehicle"
import { format } from "date-fns"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { generatePdfFromElement } from "@/utils/pdfGenerator"
import { Document } from "@/types/document"
import { FileText } from 'lucide-react'

interface ViewOccurrenceModalProps {
  isOpen: boolean
  onClose: () => void
  occurrence: Occurrence | null
  allDocuments: Document[];
}

export function ViewOccurrenceModal({ isOpen, onClose, occurrence, allDocuments }: ViewOccurrenceModalProps) {
  if (!occurrence) return null

  const occurrenceDocuments = allDocuments.filter(doc => doc.recordId === occurrence.id && doc.recordType === 'occurrence');
  const generationDate = format(new Date(), "dd/MM/yyyy HH:mm:ss");

  const handleGeneratePdf = () => {
    console.log("[ViewOccurrenceModal] Botão 'Gerar PDF' clicado.");
    if (occurrence) {
      generatePdfFromElement('view-occurrence-modal-content', `detalhes_ocorrencia_${occurrence.vehicleId}_${occurrence.id}.pdf`);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Detalhes da Ocorrência ({occurrence.tipoOcorrencia})</DialogTitle>
        </DialogHeader>
        <div id="view-occurrence-modal-content" className="grid gap-4 py-4 p-6 bg-white dark:bg-gray-900 text-foreground">
          <h2 className="text-3xl font-extrabold text-center mb-6 text-primary-foreground">Relatório Detalhado de Ocorrência</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <p className="text-lg"><strong>Veículo ID:</strong> <span className="font-medium">{occurrence.vehicleId}</span></p>
            <p className="text-lg"><strong>Tipo de Ocorrência:</strong> <span className="font-medium">{occurrence.tipoOcorrencia}</span></p>
            <p className="text-lg"><strong>Data de Registro:</strong> <span className="font-medium">{format(occurrence.registroData, "dd/MM/yyyy HH:mm")}</span></p>
            <p className="text-lg"><strong>ID da Ocorrência:</strong> <span className="font-medium">{occurrence.id}</span></p>
          </div>

          <h3 className="text-xl font-semibold mt-4 mb-3 text-primary-foreground">Itens da Ocorrência</h3>
          <div className="w-full overflow-x-auto border rounded-lg shadow-sm">
            <Table className="min-w-full divide-y divide-border">
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold text-foreground py-3 px-4">Código</TableHead>
                  <TableHead className="font-semibold text-foreground py-3 px-4">Descrição</TableHead>
                  <TableHead className="font-semibold text-foreground py-3 px-4">SIF</TableHead>
                  <TableHead className="font-semibold text-foreground py-3 px-4">Validade Etiqueta</TableHead>
                  <TableHead className="font-semibold text-foreground py-3 px-4">Qt</TableHead>
                  <TableHead className="font-semibold text-foreground py-3 px-4">Peso por Item (kg)</TableHead>
                  <TableHead className="font-semibold text-foreground py-3 px-4">Tipo Peso</TableHead>
                  <TableHead className="text-right font-semibold text-foreground py-3 px-4">Peso Total Item (kg)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-border">
                {occurrence.items.map((item, index) => (
                  <TableRow key={index} className={index % 2 === 0 ? "bg-background" : "bg-card"}>
                    <TableCell className="py-2 px-4">{item.codigo}</TableCell>
                    <TableCell className="py-2 px-4">{item.descricao}</TableCell>
                    <TableCell className="py-2 px-4">{item.sif}</TableCell>
                    <TableCell className="py-2 px-4">{item.validadeEtiqueta ? format(item.validadeEtiqueta, "dd/MM/yyyy") : 'N/A'}</TableCell>
                    <TableCell className="py-2 px-4">{item.quantidade}</TableCell>
                    <TableCell className="py-2 px-4">{item.pesoPorItem.toFixed(2)}</TableCell>
                    <TableCell className="py-2 px-4">{item.tipoPeso === 'fixo' ? 'Fixo' : 'Variável'}</TableCell>
                    <TableCell className="text-right py-2 px-4">{item.pesoTotalItem.toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="text-right text-xl font-bold mt-4 text-primary-foreground">
            Peso Total Geral da Ocorrência: {occurrence.pesoTotalGeral.toFixed(2)} kg
          </div>

          {occurrenceDocuments.length > 0 && (
            <div className="mt-6 space-y-2">
              <h3 className="text-xl font-semibold text-primary-foreground">Documentos Anexados</h3>
              <ul className="space-y-1 text-base">
                {occurrenceDocuments.map((doc) => (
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
          <div className="text-sm text-muted-foreground mt-8 text-center">
            Gerado em: {generationDate}
          </div>
        </div>
        <DialogFooter className="flex justify-end gap-2 pt-4">
          <Button type="button" onClick={onClose} className="bg-blue-600 hover:bg-blue-700">Fechar</Button>
          <Button type="button" variant="outline" onClick={handleGeneratePdf} className="border-blue-600 text-blue-600 hover:bg-blue-50">
            Gerar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
