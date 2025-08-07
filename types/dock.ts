export interface Dock {
  id: string;
  name: string;
  status: 'available' | 'occupied' | 'maintenance' | 'scheduled'; // Changed to English for consistency with DB
  scheduledVehicleId: string | null;
  scheduledTime: Date | null;
  estimatedCompletion: Date | null;
  type: 'Geral' | 'Refrigerada' | 'Carga Pesada';
}
