"use client"

import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { CalendarIcon, Clock } from 'lucide-react'
import { format, setHours, setMinutes, setSeconds } from "date-fns"
import { cn } from "@/lib/utils"
import { Vehicle } from './vehicle-form'
import { Dock } from '@/types/dock'

interface DockSchedulingModalProps {
  isOpen: boolean;
  onClose: () => void;
  dock: Dock; // A doca que está sendo agendada
  vehicles: Vehicle[]; // Lista de veículos disponíveis para agendamento
  onSchedule: (dockId: string, vehicleId: string, scheduledTime: Date, estimatedCompletion: Date) => void;
}

export function DockSchedulingModal({ isOpen, onClose, dock, vehicles, onSchedule }: DockSchedulingModalProps) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [scheduledDate, setScheduledDate] = useState<Date | undefined>(undefined);
  const [scheduledTime, setScheduledTime] = useState<string>("08:00"); // HH:mm
  const [estimatedCompletionTime, setEstimatedCompletionTime] = useState<string>("09:00"); // HH:mm

  useEffect(() => {
    // Resetar estados quando o modal é aberto para uma nova doca ou fechado
    if (isOpen) {
      setSelectedVehicleId("");
      setScheduledDate(undefined);
      setScheduledTime("08:00");
      setEstimatedCompletionTime("09:00");
    }
  }, [isOpen, dock.id]);

  const handleSchedule = () => {
    if (!selectedVehicleId || !scheduledDate || !scheduledTime || !estimatedCompletionTime) {
      alert("Por favor, preencha todos os campos.");
      return;
    }

    const [schHours, schMinutes] = scheduledTime.split(':').map(Number);
    const [estHours, estMinutes] = estimatedCompletionTime.split(':').map(Number);

    let finalScheduledTime = setHours(setMinutes(setSeconds(scheduledDate, 0), schMinutes), schHours);
    let finalEstimatedCompletion = setHours(setMinutes(setSeconds(scheduledDate, 0), estMinutes), estHours);

    // Se a hora de término for anterior à hora de início, assumir que é no dia seguinte
    if (finalEstimatedCompletion.getTime() < finalScheduledTime.getTime()) {
      finalEstimatedCompletion.setDate(finalEstimatedCompletion.getDate() + 1);
    }

    onSchedule(dock.id, selectedVehicleId, finalScheduledTime, finalEstimatedCompletion);
    onClose();
  };

  const availableVehicles = vehicles.filter(v => v.status === 'Pátio' || v.status === 'Em-Descarga'); // Pode agendar veículos no pátio ou já em descarga para outra doca

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-background text-foreground">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Agendar Doca {dock.name}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="vehicle-select">Veículo</Label>
            <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
              <SelectTrigger id="vehicle-select">
                <SelectValue placeholder="Selecione um veículo" />
              </SelectTrigger>
              <SelectContent>
                {availableVehicles.length === 0 ? (
                  <SelectItem value="no-vehicles" disabled>Nenhum veículo disponível</SelectItem>
                ) : (
                  availableVehicles.map(v => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.placa} (Status: {v.status})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scheduled-date">Data de Agendamento</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !scheduledDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {scheduledDate ? format(scheduledDate, "PPP") : <span>Escolha uma data</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={scheduledDate}
                  onSelect={setScheduledDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="scheduled-time">Hora de Início</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="scheduled-time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="estimated-completion-time">Previsão de Término</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="estimated-completion-time"
                  type="time"
                  value={estimatedCompletionTime}
                  onChange={(e) => setEstimatedCompletionTime(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSchedule} disabled={!selectedVehicleId || !scheduledDate}>Agendar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
