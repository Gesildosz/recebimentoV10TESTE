import { Vehicle, Occurrence } from '@/types/vehicle';
import { Dock } from '@/types/dock';
import {
  ReportFilter,
  ProductivityReport,
  UnloadTimeReport,
  OccurrenceReport,
  ExecutiveMetrics,
  DailyProductivityTrend,
  DailyUnloadTimeTrend,
} from '@/types/reports';
import { format, isWithinInterval, addDays, addHours, addMinutes, subDays, startOfDay, endOfDay, eachDayOfInterval } from 'date-fns';

export class ReportGenerator {
  private vehicles: Vehicle[];
  private occurrences: Occurrence[];
  private docks: Dock[];

  constructor(vehicles: Vehicle[], occurrences: Occurrence[], docks: Dock[]) {
    this.vehicles = vehicles;
    this.occurrences = occurrences;
    this.docks = docks;
  }

  private filterData(filter: ReportFilter) {
    let filteredVehicles = this.vehicles;
    let filteredOccurrences = this.occurrences;

    if (filter.startDate && filter.endDate) {
      filteredVehicles = filteredVehicles.filter(v =>
        v.agendamento && isWithinInterval(v.agendamento, { start: filter.startDate!, end: filter.endDate! })
      );
      filteredOccurrences = filteredOccurrences.filter(o =>
        o.registroData && isWithinInterval(o.registroData, { start: filter.startDate!, end: filter.endDate! })
      );
    }

    if (filter.dockIds && filter.dockIds.length > 0) {
      filteredVehicles = filteredVehicles.filter(v => v.doca && filter.dockIds!.includes(v.doca));
    }

    if (filter.vehicleTypes && filter.vehicleTypes.length > 0) {
      filteredVehicles = filteredVehicles.filter(v => filter.vehicleTypes!.includes(v.tipo));
    }

    if (filter.statuses && filter.statuses.length > 0) {
      filteredVehicles = filteredVehicles.filter(v => filter.statuses!.includes(v.status));
    }

    if (filter.occurrenceTypes && filter.occurrenceTypes.length > 0) {
      filteredOccurrences = filteredOccurrences.filter(o => filter.occurrenceTypes!.includes(o.tipoOcorrencia));
    }

    return { filteredVehicles, filteredOccurrences };
  }

  generateProductivityReport(filter: ReportFilter): ProductivityReport[] {
    const { filteredVehicles, filteredOccurrences } = this.filterData(filter);

    const dockMap = new Map<string, {
      totalVehicles: number;
      totalUnloadTime: number;
      totalOccurrences: number;
      dockName: string;
    }>();

    this.docks.forEach(dock => {
      dockMap.set(dock.id, {
        totalVehicles: 0,
        totalUnloadTime: 0,
        totalOccurrences: 0,
        dockName: dock.name,
      });
    });

    filteredVehicles.forEach(vehicle => {
      if (vehicle.doca && dockMap.has(vehicle.doca)) { // Use vehicle.doca
        const dockStats = dockMap.get(vehicle.doca)!;
        dockStats.totalVehicles++;
        if (vehicle.entryTime && vehicle.exitTime) {
          const unloadTime = (vehicle.exitTime.getTime() - vehicle.entryTime.getTime()) / (1000 * 60); // minutes
          dockStats.totalUnloadTime += unloadTime;
        }
      }
    });

    filteredOccurrences.forEach(occurrence => {
      const vehicle = this.vehicles.find(v => v.id === occurrence.vehicleId);
      if (vehicle && vehicle.doca && dockMap.has(vehicle.doca)) { // Use vehicle.doca
        dockMap.get(vehicle.doca)!.totalOccurrences++;
      }
    });

    const report: ProductivityReport[] = Array.from(dockMap.entries()).map(([dockId, stats]) => {
      const averageUnloadTime = stats.totalVehicles > 0 ? stats.totalUnloadTime / stats.totalVehicles : 0;
      // Simulate efficiency and utilization for demonstration
      const efficiency = Math.min(100, (averageUnloadTime > 0 ? (30 / averageUnloadTime) * 100 : 100)); // Target 30 min
      const utilizationRate = Math.min(100, (stats.totalVehicles > 0 ? (stats.totalVehicles / 5) * 100 : 0)); // Max 5 vehicles per dock for demo

      return {
        dockId,
        dockName: stats.dockName,
        totalVehicles: stats.totalVehicles,
        averageUnloadTime: averageUnloadTime,
        totalOccurrences: stats.totalOccurrences,
        efficiency: efficiency,
        utilizationRate: utilizationRate,
      };
    }).sort((a, b) => a.dockName.localeCompare(b.dockName));

    return report;
  }

  generateUnloadTimeReport(filter: ReportFilter): UnloadTimeReport[] {
    const { filteredVehicles } = this.filterData(filter);

    const vehicleTypeMap = new Map<string, {
      times: number[];
      totalVehicles: number;
    }>();

    filteredVehicles.forEach(vehicle => {
      if (vehicle.entryTime && vehicle.exitTime) {
        const unloadTime = (vehicle.exitTime.getTime() - vehicle.entryTime.getTime()) / (1000 * 60); // minutes
        if (!vehicleTypeMap.has(vehicle.tipo)) { // Use vehicle.tipo
          vehicleTypeMap.set(vehicle.tipo, { times: [], totalVehicles: 0 });
        }
        vehicleTypeMap.get(vehicle.tipo)!.times.push(unloadTime);
        vehicleTypeMap.get(vehicle.tipo)!.totalVehicles++;
      }
    });

    const report: UnloadTimeReport[] = Array.from(vehicleTypeMap.entries()).map(([type, stats]) => {
      const averageTime = stats.times.length > 0 ? stats.times.reduce((sum, t) => sum + t, 0) / stats.times.length : 0;
      const minTime = stats.times.length > 0 ? Math.min(...stats.times) : 0;
      const maxTime = stats.times.length > 0 ? Math.max(...stats.times) : 0;
      const standardDeviation = stats.times.length > 1
        ? Math.sqrt(stats.times.map(x => Math.pow(x - averageTime, 2)).reduce((a, b) => a + b) / (stats.times.length - 1))
        : 0;

      return {
        vehicleType: type,
        averageTime: averageTime,
        minTime: minTime,
        maxTime: maxTime,
        totalVehicles: stats.totalVehicles,
        standardDeviation: standardDeviation,
      };
    }).sort((a, b) => a.vehicleType.localeCompare(b.vehicleType));

    return report;
  }

  generateOccurrenceReport(filter: ReportFilter): OccurrenceReport[] {
    const { filteredOccurrences } = this.filterData(filter);

    const occurrenceTypeMap = new Map<string, {
      count: number;
      totalWeight: number;
    }>();

    filteredOccurrences.forEach(occurrence => {
      if (!occurrenceTypeMap.has(occurrence.tipoOcorrencia)) { // Use occurrence.tipoOcorrencia
        occurrenceTypeMap.set(occurrence.tipoOcorrencia, { count: 0, totalWeight: 0 });
      }
      occurrenceTypeMap.get(occurrence.tipoOcorrencia)!.count++;
      occurrenceTypeMap.get(occurrence.tipoOcorrencia)!.totalWeight += occurrence.pesoTotalGeral || 0; // Use pesoTotalGeral
    });

    const totalOccurrences = filteredOccurrences.length;
    const report: OccurrenceReport[] = Array.from(occurrenceTypeMap.entries()).map(([type, stats]) => ({
      occurrenceType: type,
      count: stats.count,
      percentage: totalOccurrences > 0 ? (stats.count / totalOccurrences) * 100 : 0,
      totalWeight: stats.totalWeight,
    })).sort((a, b) => a.occurrenceType.localeCompare(b.occurrenceType)); // Sort by occurrenceType

    return report;
  }

  generateExecutiveMetrics(filter: ReportFilter): ExecutiveMetrics {
    const { filteredVehicles, filteredOccurrences } = this.filterData(filter);

    const totalVehiclesProcessed = filteredVehicles.filter(v => v.status === 'Finalizado').length;
    let totalProcessingTime = 0;
    let onTimeDeliveries = 0;

    filteredVehicles.forEach(vehicle => {
      if (vehicle.entryTime && vehicle.exitTime) {
        const processingTime = (vehicle.exitTime.getTime() - vehicle.entryTime.getTime()) / (1000 * 60); // minutes
        totalProcessingTime += processingTime;
        // Simulate on-time delivery (e.g., if processing time is less than 45 minutes)
        if (processingTime <= 45) {
          onTimeDeliveries++;
        }
      }
    });

    const averageProcessingTime = totalVehiclesProcessed > 0 ? totalProcessingTime / totalVehiclesProcessed : 0;
    const onTimeDeliveryRate = totalVehiclesProcessed > 0 ? (onTimeDeliveries / totalVehiclesProcessed) * 100 : 0;
    const occurrenceRate = filteredVehicles.length > 0 ? (filteredOccurrences.length / filteredVehicles.length) * 100 : 0;

    const criticalIssues: string[] = [];
    if (occurrenceRate > 10) {
      criticalIssues.push(`Alta taxa de ocorrências: ${occurrenceRate.toFixed(1)}%`);
    }
    if (averageProcessingTime > 60) {
      criticalIssues.push(`Tempo médio de processamento elevado: ${averageProcessingTime.toFixed(0)} min`);
    }
    if (onTimeDeliveryRate < 80) {
      criticalIssues.push(`Baixa taxa de entregas no prazo: ${onTimeDeliveryRate.toFixed(1)}%`);
    }

    // Simulate dock utilization
    const totalDocks = this.docks.length;
    const occupiedDocks = this.docks.filter(d => d.status === 'occupied' || d.status === 'scheduled').length;
    const dockUtilization = totalDocks > 0 ? (occupiedDocks / totalDocks) * 100 : 0;

    // Simulate top performing docks (e.g., those with highest efficiency from productivity report)
    const productivity = this.generateProductivityReport(filter);
    const topPerformingDocks = productivity
      .sort((a, b) => b.efficiency - a.efficiency)
      .slice(0, 3)
      .map(d => d.dockName);

    return {
      totalVehiclesProcessed,
      averageProcessingTime,
      onTimeDeliveryRate,
      occurrenceRate,
      criticalIssues,
      dockUtilization,
      topPerformingDocks
    };
  }

  generateDailyProductivityTrend(filter: ReportFilter): DailyProductivityTrend[] {
    const { filteredVehicles } = this.filterData(filter);
    const trendMap = new Map<string, { totalEfficiency: number; totalUtilization: number; count: number }>();

    if (!filter.startDate || !filter.endDate) {
      return []; // Requires date range for daily trend
    }

    const allDates = eachDayOfInterval({ start: filter.startDate, end: filter.endDate });

    allDates.forEach(date => {
      const dateString = format(date, 'yyyy-MM-dd');
      trendMap.set(dateString, { totalEfficiency: 0, totalUtilization: 0, count: 0 });
    });

    filteredVehicles.forEach(vehicle => {
      if (vehicle.entryTime && vehicle.exitTime) {
        const dateString = format(vehicle.entryTime, 'yyyy-MM-dd');
        if (trendMap.has(dateString)) {
          const stats = trendMap.get(dateString)!;
          const unloadTime = (vehicle.exitTime.getTime() - vehicle.entryTime.getTime()) / (1000 * 60);
          const efficiency = Math.min(100, (unloadTime > 0 ? (30 / unloadTime) * 100 : 100));
          const utilization = Math.min(100, (1 / 5) * 100); // Simplified utilization per vehicle for demo

          stats.totalEfficiency += efficiency;
          stats.totalUtilization += utilization;
          stats.count++;
        }
      }
    });

    const trend: DailyProductivityTrend[] = Array.from(trendMap.entries())
      .map(([date, stats]) => ({
        date,
        averageEfficiency: stats.count > 0 ? stats.totalEfficiency / stats.count : 0,
        averageUtilization: stats.count > 0 ? stats.totalUtilization / stats.count : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return trend;
  }

  generateDailyUnloadTimeTrend(filter: ReportFilter): DailyUnloadTimeTrend[] {
    const { filteredVehicles } = this.filterData(filter);
    const trendMap = new Map<string, Map<string, { totalTime: number; count: number }>>(); // date -> vehicleType -> stats

    if (!filter.startDate || !filter.endDate) {
      return []; // Requires date range for daily trend
    }

    const allDates = eachDayOfInterval({ start: filter.startDate, end: filter.endDate });
    const allVehicleTypes = Array.from(new Set(this.vehicles.map(v => v.tipo))); // Use v.tipo

    allDates.forEach(date => {
      const dateString = format(date, 'yyyy-MM-dd');
      trendMap.set(dateString, new Map());
      allVehicleTypes.forEach(type => {
        trendMap.get(dateString)!.set(type, { totalTime: 0, count: 0 });
      });
    });

    filteredVehicles.forEach(vehicle => {
      if (vehicle.entryTime && vehicle.exitTime) {
        const dateString = format(vehicle.entryTime, 'yyyy-MM-dd');
        if (trendMap.has(dateString) && trendMap.get(dateString)!.has(vehicle.tipo)) { // Use vehicle.tipo
          const stats = trendMap.get(dateString)!.get(vehicle.tipo)!;
          const unloadTime = (vehicle.exitTime.getTime() - vehicle.entryTime.getTime()) / (1000 * 60); // minutes
          stats.totalTime += unloadTime;
          stats.count++;
        }
      }
    });

    const trend: DailyUnloadTimeTrend[] = [];
    Array.from(trendMap.entries()).forEach(([date, typeMap]) => {
      Array.from(typeMap.entries()).forEach(([vehicleType, stats]) => {
        trend.push({
          date,
          vehicleType,
          averageTime: stats.count > 0 ? stats.totalTime / stats.count : 0,
        });
      });
    });

    return trend.sort((a, b) => a.date.localeCompare(b.date) || a.vehicleType.localeCompare(b.vehicleType));
  }
}
