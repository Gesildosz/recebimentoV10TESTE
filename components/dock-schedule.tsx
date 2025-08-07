"use client"

import React, { useState } from 'react'
import { DockCard } from './dock-card'
import { DockSchedulingModal } from './dock-scheduling-modal'
import { Dock } from '@/types/dock'
import { Vehicle } from './vehicle-form'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search } from 'lucide-react'

interface DockScheduleProps {
  docks: Dock[];
  vehicles: Vehicle[];
  onScheduleDock: (dockId: string, vehicleId: string, scheduledTime: Date, estimatedCompletion: Date) => void;
  onReleaseDock: (dockId: string) => void;
}

export function DockSchedule({ docks, vehicles, onScheduleDock, onReleaseDock }: DockScheduleProps) {
  const [isSchedulingModalOpen, setIsSchedulingModalOpen] = useState(false);
  const [selectedDock, setSelectedDock] = useState<Dock | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleOpenSchedulingModal = (dockId: string) => {
    const dock = docks.find(d => d.id === dockId);
    if (dock) {
      setSelectedDock(dock);
      setIsSchedulingModalOpen(true);
    }
  };

  const handleCloseSchedulingModal = () => {
    setIsSchedulingModalOpen(false);
    setSelectedDock(null);
  };

  const filteredDocks = docks.filter(dock =>
    dock.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (dock.scheduledVehicleId && vehicles.find(v => v.id === dock.scheduledVehicleId)?.placa.toLowerCase().includes(searchTerm.toLowerCase())) ||
    dock.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-foreground">Agendamento e Ocupação de Docas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar doca por nome, veículo ou status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 max-w-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDocks.length === 0 ? (
            <p className="col-span-full text-center text-muted-foreground py-8">Nenhuma doca encontrada com os critérios de pesquisa.</p>
          ) : (
            filteredDocks.map(dock => (
              <DockCard
                key={dock.id}
                dock={dock}
                vehicle={dock.scheduledVehicleId ? vehicles.find(v => v.id === dock.scheduledVehicleId) : null}
                onSchedule={handleOpenSchedulingModal}
                onRelease={onReleaseDock}
              />
            ))
          )}
        </div>

        {selectedDock && (
          <DockSchedulingModal
            isOpen={isSchedulingModalOpen}
            onClose={handleCloseSchedulingModal}
            dock={selectedDock}
            vehicles={vehicles}
            onSchedule={onScheduleDock}
          />
        )}
      </CardContent>
    </Card>
  );
}
