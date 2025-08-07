import { Document } from "./document";

export interface VehicleHistoryEntry {
  timestamp: Date;
  status: Vehicle['status'];
  doca?: string; // Changed from dockId to doca for consistency with Vehicle type
  details?: string;
  occurrenceId?: string;
}

export interface Vehicle {
  id: string;
  placa: string; // Changed from licensePlate to placa
  tipo: 'Seca' | 'Resfriado' | 'Congelado' | 'Mista'; // Changed from type to tipo
  status: 'Pátio' | 'Em-Descarga' | 'Finalizado' | 'Aguardando';
  entryTime: Date | null;
  exitTime: Date | null;
  doca: string | null; // Changed from dockId to doca
  cargoWeight: number;
  driverName: string;
  agendamento: Date;
  scheduledExitTime: Date | null;
  lacre: string; // Added lacre
  temperatura: string; // Added temperatura
  history?: VehicleHistoryEntry[];
}

export interface OccurrenceItem {
  codigo: string;
  descricao: string;
  sif: string;
  validadeEtiqueta: Date;
  quantidade: number;
  pesoPorItem: number;
  tipoPeso: 'fixo' | 'variavel';
  pesoTotalItem: number;
}

export interface Occurrence {
  id: string;
  vehicleId: string;
  tipoOcorrencia: 'Avaria' | 'Falta' | 'Sobra' | 'Shelf' | 'Inversão'; // Changed from type to tipoOcorrencia
  description: string;
  registroData: Date; // Changed from date to registroData
  weightImpact: number;
  dockId: string | null;
  items: OccurrenceItem[];
  pesoTotalGeral: number;
}
