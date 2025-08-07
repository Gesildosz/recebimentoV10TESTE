export interface ReportFilter {
  startDate?: Date;
  endDate?: Date;
  dockIds?: string[];
  vehicleTypes?: string[];
  statuses?: string[];
  occurrenceTypes?: string[];
}

export interface ProductivityReport {
  dockId: string;
  dockName: string;
  totalVehicles: number;
  averageUnloadTime: number; // in minutes
  totalOccurrences: number;
  efficiency: number; // percentage
  utilizationRate: number; // percentage
}

export interface UnloadTimeReport {
  vehicleType: string;
  averageTime: number; // in minutes
  minTime: number; // in minutes
  maxTime: number; // in minutes
  totalVehicles: number;
  standardDeviation: number; // in minutes
}

export interface OccurrenceReport {
  occurrenceType: string;
  count: number;
  percentage: number;
  totalWeight: number; // in kg
}

export interface ExecutiveMetrics {
  totalVehiclesProcessed: number;
  averageProcessingTime: number; // in minutes
  onTimeDeliveryRate: number; // percentage
  occurrenceRate: number; // percentage
  criticalIssues: string[];
}

// New interfaces for daily trends
export interface DailyProductivityTrend {
  date: string; // YYYY-MM-DD
  averageEfficiency: number; // percentage
  averageUtilization: number; // percentage
}

export interface DailyUnloadTimeTrend {
  date: string; // YYYY-MM-DD
  vehicleType: string;
  averageTime: number; // in minutes
}
