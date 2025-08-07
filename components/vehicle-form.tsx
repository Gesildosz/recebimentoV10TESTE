"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { CalendarIcon } from 'lucide-react'
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { DocumentUpload } from "./document-upload"
import { Document } from "@/types/document"
import { Vehicle, Occurrence } from '@/types/vehicle'

interface VehicleFormProps {
  onSaveVehicle: (vehicle: Omit<Vehicle, 'history'> & { documents?: Document[] }) => void
  onRegisterOccurrence: (occurrence: Omit<Occurrence, 'id' | 'registroData'>) => void
  vehicles: Vehicle[]
  initialVehicle?: Vehicle | null
  onCancelEdit?: () => void
  initialDocuments?: Document[];
  onDocumentsChange: (documents: Document[]) => void;
  onOpenVehicleSelectionForOccurrence: () => void;
}

export function VehicleForm({ onSaveVehicle, onRegisterOccurrence, vehicles, initialVehicle, onCancelEdit, initialDocuments = [], onDocumentsChange, onOpenVehicleSelectionForOccurrence }: VehicleFormProps) {
  const [doca, setDoca] = useState("")
  const [placa, setPlaca] = useState("")
  const [lacre, setLacre] = useState("")
  const [temperatura, setTemperatura] = useState("")
  const [tipo, setTipo] = useState<Vehicle['tipo'] | "">("")
  const [agendamento, setAgendamento] = useState<Date | undefined>(undefined)
  const [status, setStatus] = useState<Vehicle['status'] | "">("")
  const [vehicleDocuments, setVehicleDocuments] = useState<Document[]>(initialDocuments);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    console.log("[VehicleForm] useEffect - initialVehicle mudou:", initialVehicle);
    if (initialVehicle) {
      setDoca(initialVehicle.doca || "")
      setPlaca(initialVehicle.placa)
      setLacre(initialVehicle.lacre || "")
      setTemperatura(initialVehicle.temperatura || "")
      setTipo(initialVehicle.tipo)
      setAgendamento(initialVehicle.agendamento)
      setStatus(initialVehicle.status)
      setVehicleDocuments(initialDocuments); // Use initialDocuments prop for existing vehicle docs
      console.log("[VehicleForm] Formulário preenchido para edição de veículo:", initialVehicle.id);
    } else {
      setDoca("")
      setPlaca("")
      setLacre("")
      setTemperatura("")
      setTipo("")
      setAgendamento(undefined)
      setStatus("")
      setVehicleDocuments([]);
      console.log("[VehicleForm] Formulário limpo para adição de novo veículo.");
    }
  }, [initialVehicle, initialDocuments])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return;

    console.log("[VehicleForm] handleSubmit - Tentando salvar veículo. Estado atual:", { doca, placa, lacre, temperatura, tipo, agendamento, status, vehicleDocuments });
    if (doca && placa && lacre && temperatura && tipo && agendamento && status) {
      setIsSubmitting(true);
      try {
        const vehicleData = {
          id: initialVehicle?.id || crypto.randomUUID(),
          doca,
          placa,
          lacre,
          temperatura,
          tipo,
          agendamento,
          status,
          entryTime: initialVehicle?.entryTime || new Date(), // Keep existing or set new
          exitTime: initialVehicle?.exitTime || null, // Keep existing or set null
          cargoWeight: initialVehicle?.cargoWeight || 0, // Keep existing or set default
          driverName: initialVehicle?.driverName || '', // Keep existing or set default
          scheduledExitTime: initialVehicle?.scheduledExitTime || null, // Keep existing or set null
          documents: vehicleDocuments // Pass current documents from state
        };
        console.log("[VehicleForm] handleSubmit - Dados do veículo a serem enviados:", vehicleData);
        await onSaveVehicle(vehicleData);
        if (!initialVehicle) {
          console.log("[VehicleForm] Formulário limpo após adição bem-sucedida.");
          setDoca("")
          setPlaca("")
          setLacre("")
          setTemperatura("")
          setTipo("")
          setAgendamento(undefined)
          setStatus("")
          setVehicleDocuments([]);
        }
        if (onCancelEdit) onCancelEdit();
      } catch (error) {
        console.error("[VehicleForm] Erro ao salvar veículo:", error);
        alert("Ocorreu um erro ao salvar o veículo. Tente novamente.");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      console.warn("[VehicleForm] handleSubmit - Validação falhou: Por favor, preencha todos os dados do veículo.");
      alert("Por favor, preencha todos os dados do veículo.")
    }
  }

  const handleRegisterOccurrenceClick = () => {
    onOpenVehicleSelectionForOccurrence();
  }

  const handleVehicleDocumentsChange = (docs: Document[]) => {
    console.log("[VehicleForm] handleVehicleDocumentsChange - Documentos do veículo atualizados:", docs);
    setVehicleDocuments(docs);
    // This callback is important to propagate changes up to the parent (Page)
    // so that when onSaveVehicle is called, the latest documents are included.
    // However, the `onDocumentsChange` prop here is primarily for the parent to manage its `allDocuments` state.
    // The actual documents passed to `onSaveVehicle` come from `vehicleDocuments` state.
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-foreground">{initialVehicle ? "Editar Dados do Veículo" : "Atualizar Dados dos Veículos"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="doca" className="text-foreground">Doca</Label>
            <Select value={doca} onValueChange={setDoca} disabled={isSubmitting}>
              <SelectTrigger id="doca">
                <SelectValue placeholder="Selecione a Doca" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 50 }, (_, i) => (
                  <SelectItem key={i + 1} value={String(i + 1).padStart(2, '0')}>
                    {String(i + 1).padStart(2, '0')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="placa" className="text-foreground">Placa</Label>
            <Input
              id="placa"
              placeholder="Digite a placa"
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              disabled={isSubmitting}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lacre" className="text-foreground">Lacre</Label>
            <Input id="lacre" placeholder="Digite o lacre" value={lacre} onChange={(e) => setLacre(e.target.value)} disabled={isSubmitting} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="temperatura" className="text-foreground">Temperatura</Label>
            <Input
              id="temperatura"
              placeholder="Digite a temperatura"
              value={temperatura}
              onChange={(e) => setTemperatura(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tipo" className="text-foreground">Tipo</Label>
            <Select value={tipo} onValueChange={(value: Vehicle['tipo']) => setTipo(value)} disabled={isSubmitting}>
              <SelectTrigger id="tipo">
                <SelectValue placeholder="Selecione o Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Resfriado">Resfriado</SelectItem>
                <SelectItem value="Congelado">Congelado</SelectItem>
                <SelectItem value="Mista">Mista</SelectItem>
                <SelectItem value="Seca">Seca</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="agendamento" className="text-foreground">Agendamento</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !agendamento && "text-muted-foreground"
                  )}
                  disabled={isSubmitting}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {agendamento ? format(agendamento, "PPP") : <span>Escolha uma data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={agendamento}
                  onSelect={setAgendamento}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status" className="text-foreground">Status</Label>
            <Select value={status} onValueChange={(value: Vehicle['status']) => setStatus(value)} disabled={isSubmitting}>
              <SelectTrigger id="status">
                <SelectValue placeholder="Selecione o Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Em-Descarga">Em-Descarga</SelectItem>
                <SelectItem value="Pátio">Pátio</SelectItem>
                <SelectItem value="Finalizado">Finalizado</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-full">
            <DocumentUpload
              recordId={initialVehicle?.id || "new-vehicle"}
              recordType="vehicle"
              initialDocuments={vehicleDocuments}
              onDocumentsChange={handleVehicleDocumentsChange}
            />
          </div>
          <div className="col-span-full flex flex-wrap justify-center gap-2 mt-4">
            <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90">
              {isSubmitting ? (initialVehicle ? "Salvando..." : "Adicionando...") : (initialVehicle ? "Salvar Alterações" : "Adicionar Veículo")}
            </Button>
            {initialVehicle && (
              <Button type="button" variant="outline" onClick={onCancelEdit} disabled={isSubmitting}>
                Cancelar Edição
              </Button>
            )}
            <Button type="button" variant="outline" onClick={handleRegisterOccurrenceClick} disabled={isSubmitting} className="border-primary text-primary hover:bg-primary/10">
              Registrar Ocorrência
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
