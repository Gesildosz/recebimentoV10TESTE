"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Truck, Calendar, CheckCircle, Wrench, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Dock } from '@/types/dock'
import { Vehicle } from './vehicle-form'

interface DockCardProps {
  dock: Dock;
  vehicle?: Vehicle | null; // O veículo agendado para esta doca, se houver
  onSchedule: (dockId: string) => void;
  onRelease: (dockId: string) => void;
}

export function DockCard({ dock, vehicle, onSchedule, onRelease }: DockCardProps) {
  const getStatusClass = (status: Dock['status']) => {
    switch (status) {
      case 'available': return 'bg-green-100 border-green-500 text-green-800 dark:bg-green-900 dark:border-green-700 dark:text-green-200';
      case 'occupied': return 'bg-red-100 border-red-500 text-red-800 dark:bg-red-900 dark:border-red-700 dark:text-red-200';
      case 'scheduled': return 'bg-yellow-100 border-yellow-500 text-yellow-800 dark:bg-yellow-900 dark:border-yellow-700 dark:text-yellow-200';
      case 'maintenance': return 'bg-gray-100 border-gray-500 text-gray-800 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200';
      default: return 'bg-blue-100 border-blue-500 text-blue-800 dark:bg-blue-900 dark:border-blue-700 dark:text-blue-200';
    }
  };

  const getStatusLabel = (status: Dock['status']) => {
    switch (status) {
      case 'available': return 'Disponível';
      case 'occupied': return 'Ocupada';
      case 'scheduled': return 'Agendada';
      case 'maintenance': return 'Manutenção';
      default: return 'Desconhecido';
    }
  };

  const getStatusIcon = (status: Dock['status']) => {
    switch (status) {
      case 'available': return <CheckCircle className="h-5 w-5" />;
      case 'occupied': return <Truck className="h-5 w-5" />;
      case 'scheduled': return <Calendar className="h-5 w-5" />;
      case 'maintenance': return <Wrench className="h-5 w-5" />;
      default: return null;
    }
  };

  return (
    <Card className={cn("border-l-4 shadow-md transition-all duration-200 hover:shadow-lg", getStatusClass(dock.status))}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-bold flex items-center gap-2">
          {getStatusIcon(dock.status)}
          {dock.name}
        </CardTitle>
        <span className="text-sm font-medium">{getStatusLabel(dock.status)}</span>
      </CardHeader>
      <CardContent className="space-y-2">
        {dock.status === 'scheduled' && vehicle && (
          <>
            <p className="text-sm">
              <Truck className="inline-block h-4 w-4 mr-1" />
              Veículo: <span className="font-semibold">{vehicle.placa}</span>
            </p>
            <p className="text-sm">
              <Calendar className="inline-block h-4 w-4 mr-1" />
              Agendado para: <span className="font-semibold">{dock.scheduledTime ? format(dock.scheduledTime, "dd/MM/yyyy HH:mm", { locale: ptBR }) : 'N/A'}</span>
            </p>
            <p className="text-sm">
              <XCircle className="inline-block h-4 w-4 mr-1" />
              Previsão de Término: <span className="font-semibold">{dock.estimatedCompletion ? format(dock.estimatedCompletion, "dd/MM/yyyy HH:mm", { locale: ptBR }) : 'N/A'}</span>
            </p>
          </>
        )}
        {dock.status === 'occupied' && vehicle && (
          <p className="text-sm">
            <Truck className="inline-block h-4 w-4 mr-1" />
            Veículo: <span className="font-semibold">{vehicle.placa}</span>
          </p>
        )}
        <div className="flex gap-2 mt-4">
          {dock.status === 'available' && (
            <Button size="sm" onClick={() => onSchedule(dock.id)} className="w-full bg-primary hover:bg-primary/90 text-white">
              Agendar
            </Button>
          )}
          {(dock.status === 'scheduled' || dock.status === 'occupied') && (
            <Button size="sm" variant="destructive" onClick={() => onRelease(dock.id)} className="w-full">
              Liberar
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
