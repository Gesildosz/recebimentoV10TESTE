import * as XLSX from 'xlsx';
import { ProductivityReport, UnloadTimeReport, OccurrenceReport, ExecutiveMetrics } from '@/types/reports';
import { Vehicle, Occurrence } from '@/types/vehicle';
import { format } from 'date-fns';

export class ExcelExporter {
  static exportProductivityReport(data: ProductivityReport[], filename: string = 'relatorio_produtividade.xlsx') {
    const ws = XLSX.utils.json_to_sheet(data.map(item => ({
      'Doca': item.dockName,
      'Total de Veículos': item.totalVehicles,
      'Tempo Médio de Descarga (min)': Math.round(item.averageUnloadTime),
      'Total de Ocorrências': item.totalOccurrences,
      'Eficiência (%)': `${item.efficiency.toFixed(1)}%`,
      'Taxa de Utilização (%)': `${item.utilizationRate.toFixed(1)}%`
    })));

    // Aplicar formatação
    const range = XLSX.utils.decode_range(ws['!ref']!);
    
    // Cabeçalhos em negrito
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!ws[cellAddress]) continue;
      ws[cellAddress].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "CCCCCC" } }
      };
    }

    // Largura das colunas
    ws['!cols'] = [
      { width: 15 }, // Doca
      { width: 18 }, // Total de Veículos
      { width: 25 }, // Tempo Médio
      { width: 20 }, // Total de Ocorrências
      { width: 15 }, // Eficiência
      { width: 20 }  // Taxa de Utilização
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Produtividade por Doca');
    
    // Adicionar metadados
    wb.Props = {
      Title: 'Relatório de Produtividade por Doca',
      Subject: 'Sistema de Gestão de Veículos',
      Author: 'Sistema de Gestão de Veículos',
      CreatedDate: new Date()
    };

    XLSX.writeFile(wb, filename);
  }

  static exportUnloadTimeReport(data: UnloadTimeReport[], filename: string = 'relatorio_tempo_descarga.xlsx') {
    const ws = XLSX.utils.json_to_sheet(data.map(item => ({
      'Tipo de Veículo': item.vehicleType,
      'Tempo Médio (min)': Math.round(item.averageTime),
      'Tempo Mínimo (min)': Math.round(item.minTime),
      'Tempo Máximo (min)': Math.round(item.maxTime),
      'Total de Veículos': item.totalVehicles,
      'Desvio Padrão': Math.round(item.standardDeviation)
    })));

    // Formatação similar ao anterior
    const range = XLSX.utils.decode_range(ws['!ref']!);
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!ws[cellAddress]) continue;
      ws[cellAddress].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "CCCCCC" } }
      };
    }

    ws['!cols'] = [
      { width: 18 }, { width: 18 }, { width: 18 }, 
      { width: 18 }, { width: 18 }, { width: 15 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Tempo de Descarga');
    
    wb.Props = {
      Title: 'Relatório de Tempo de Descarga por Tipo',
      Subject: 'Sistema de Gestão de Veículos',
      Author: 'Sistema de Gestão de Veículos',
      CreatedDate: new Date()
    };

    XLSX.writeFile(wb, filename);
  }

  static exportOccurrenceReport(data: OccurrenceReport[], filename: string = 'relatorio_ocorrencias.xlsx') {
    const ws = XLSX.utils.json_to_sheet(data.map(item => ({
      'Período': item.period,
      'Tipo de Ocorrência': item.occurrenceType,
      'Quantidade': item.count,
      'Percentual (%)': `${item.percentage.toFixed(1)}%`,
      'Peso Total (kg)': item.totalWeight.toFixed(2)
    })));

    const range = XLSX.utils.decode_range(ws['!ref']!);
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!ws[cellAddress]) continue;
      ws[cellAddress].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "CCCCCC" } }
      };
    }

    ws['!cols'] = [
      { width: 25 }, { width: 20 }, { width: 12 }, 
      { width: 15 }, { width: 18 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Relatório de Ocorrências');
    
    wb.Props = {
      Title: 'Relatório de Ocorrências por Período',
      Subject: 'Sistema de Gestão de Veículos',
      Author: 'Sistema de Gestão de Veículos',
      CreatedDate: new Date()
    };

    XLSX.writeFile(wb, filename);
  }

  static exportExecutiveReport(
    metrics: ExecutiveMetrics, 
    vehicles: Vehicle[], 
    occurrences: Occurrence[],
    filename: string = 'relatorio_executivo.xlsx'
  ) {
    const wb = XLSX.utils.book_new();

    // Aba 1: Métricas Executivas
    const metricsData = [
      ['Métrica', 'Valor'],
      ['Total de Veículos Processados', metrics.totalVehiclesProcessed],
      ['Tempo Médio de Processamento (min)', Math.round(metrics.averageProcessingTime)],
      ['Taxa de Entregas no Prazo (%)', `${metrics.onTimeDeliveryRate.toFixed(1)}%`],
      ['Total de Ocorrências', metrics.totalOccurrences],
      ['Taxa de Ocorrências (%)', `${metrics.occurrenceRate.toFixed(1)}%`],
      ['Utilização de Docas (%)', `${metrics.dockUtilization.toFixed(1)}%`],
      ['Top 3 Docas', metrics.topPerformingDocks.join(', ')],
      ['Questões Críticas', metrics.criticalIssues.join('; ')]
    ];

    const metricsWs = XLSX.utils.aoa_to_sheet(metricsData);
    metricsWs['!cols'] = [{ width: 35 }, { width: 25 }];
    
    // Formatação do cabeçalho
    metricsWs['A1'].s = { font: { bold: true }, fill: { fgColor: { rgb: "CCCCCC" } } };
    metricsWs['B1'].s = { font: { bold: true }, fill: { fgColor: { rgb: "CCCCCC" } } };

    XLSX.utils.book_append_sheet(wb, metricsWs, 'Métricas Executivas');

    // Aba 2: Dados Detalhados dos Veículos
    const vehicleData = vehicles.map(v => ({
      'Doca': v.doca,
      'Placa': v.placa,
      'Tipo': v.tipo,
      'Status': v.status,
      'Agendamento': format(v.agendamento, 'dd/MM/yyyy HH:mm'),
      'Tem Ocorrência': occurrences.some(occ => occ.vehicleId === v.id) ? 'Sim' : 'Não'
    }));

    const vehicleWs = XLSX.utils.json_to_sheet(vehicleData);
    vehicleWs['!cols'] = [
      { width: 8 }, { width: 12 }, { width: 12 }, 
      { width: 15 }, { width: 20 }, { width: 15 }
    ];

    XLSX.utils.book_append_sheet(wb, vehicleWs, 'Dados dos Veículos');

    // Aba 3: Dados das Ocorrências
    if (occurrences.length > 0) {
      const occurrenceData = occurrences.map(occ => ({
        'Veículo ID': occ.vehicleId,
        'Tipo': occ.tipoOcorrencia,
        'Data Registro': format(occ.registroData, 'dd/MM/yyyy HH:mm'),
        'Peso Total (kg)': occ.pesoTotalGeral.toFixed(2),
        'Qtd Itens': occ.items.length
      }));

      const occurrenceWs = XLSX.utils.json_to_sheet(occurrenceData);
      occurrenceWs['!cols'] = [
        { width: 15 }, { width: 15 }, { width: 20 }, 
        { width: 15 }, { width: 12 }
      ];

      XLSX.utils.book_append_sheet(wb, occurrenceWs, 'Ocorrências');
    }

    wb.Props = {
      Title: 'Relatório Executivo Completo',
      Subject: 'Sistema de Gestão de Veículos',
      Author: 'Sistema de Gestão de Veículos',
      CreatedDate: new Date()
    };

    XLSX.writeFile(wb, filename);
  }

  static exportCompleteReport(
    vehicles: Vehicle[],
    occurrences: Occurrence[],
    productivityData: ProductivityReport[],
    unloadTimeData: UnloadTimeReport[],
    occurrenceData: OccurrenceReport[],
    executiveMetrics: ExecutiveMetrics,
    filename: string = 'relatorio_completo.xlsx'
  ) {
    const wb = XLSX.utils.book_new();

    // Adicionar todas as abas
    const sheets = [
      { name: 'Resumo Executivo', data: this.createExecutiveSummarySheet(executiveMetrics) },
      { name: 'Produtividade Docas', data: this.createProductivitySheet(productivityData) },
      { name: 'Tempo Descarga', data: this.createUnloadTimeSheet(unloadTimeData) },
      { name: 'Ocorrências', data: this.createOccurrenceSheet(occurrenceData) },
      { name: 'Dados Veículos', data: this.createVehicleDataSheet(vehicles, occurrences) }
    ];

    sheets.forEach(sheet => {
      XLSX.utils.book_append_sheet(wb, sheet.data, sheet.name);
    });

    wb.Props = {
      Title: 'Relatório Completo - Sistema de Gestão de Veículos',
      Subject: 'Análise Completa de Operações',
      Author: 'Sistema de Gestão de Veículos',
      CreatedDate: new Date()
    };

    XLSX.writeFile(wb, filename);
  }

  private static createExecutiveSummarySheet(metrics: ExecutiveMetrics) {
    const data = [
      ['RELATÓRIO EXECUTIVO - SISTEMA DE GESTÃO DE VEÍCULOS'],
      [''],
      ['MÉTRICAS PRINCIPAIS'],
      ['Total de Veículos Processados', metrics.totalVehiclesProcessed],
      ['Tempo Médio de Processamento', `${Math.round(metrics.averageProcessingTime)} min`],
      ['Taxa de Entregas no Prazo', `${metrics.onTimeDeliveryRate.toFixed(1)}%`],
      [''],
      ['QUALIDADE E OCORRÊNCIAS'],
      ['Total de Ocorrências', metrics.totalOccurrences],
      ['Taxa de Ocorrências', `${metrics.occurrenceRate.toFixed(1)}%`],
      [''],
      ['UTILIZAÇÃO DE RECURSOS'],
      ['Utilização de Docas', `${metrics.dockUtilization.toFixed(1)}%`],
      [''],
      ['TOP PERFORMERS'],
      ['Melhores Docas', metrics.topPerformingDocks.join(', ')],
      [''],
      ['QUESTÕES CRÍTICAS'],
      ...metrics.criticalIssues.map(issue => ['', issue])
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{ width: 35 }, { width: 25 }];
    
    // Formatação especial para o título
    ws['A1'].s = { 
      font: { bold: true, size: 14 }, 
      fill: { fgColor: { rgb: "4472C4" } },
      font: { color: { rgb: "FFFFFF" } }
    };

    return ws;
  }

  private static createProductivitySheet(data: ProductivityReport[]) {
    return XLSX.utils.json_to_sheet(data.map(item => ({
      'Doca': item.dockName,
      'Total Veículos': item.totalVehicles,
      'Tempo Médio (min)': Math.round(item.averageUnloadTime),
      'Ocorrências': item.totalOccurrences,
      'Eficiência (%)': item.efficiency.toFixed(1),
      'Utilização (%)': item.utilizationRate.toFixed(1)
    })));
  }

  private static createUnloadTimeSheet(data: UnloadTimeReport[]) {
    return XLSX.utils.json_to_sheet(data.map(item => ({
      'Tipo Veículo': item.vehicleType,
      'Tempo Médio (min)': Math.round(item.averageTime),
      'Tempo Min (min)': Math.round(item.minTime),
      'Tempo Max (min)': Math.round(item.maxTime),
      'Total Veículos': item.totalVehicles,
      'Desvio Padrão': Math.round(item.standardDeviation)
    })));
  }

  private static createOccurrenceSheet(data: OccurrenceReport[]) {
    return XLSX.utils.json_to_sheet(data.map(item => ({
      'Período': item.period,
      'Tipo Ocorrência': item.occurrenceType,
      'Quantidade': item.count,
      'Percentual (%)': item.percentage.toFixed(1),
      'Peso Total (kg)': item.totalWeight.toFixed(2)
    })));
  }

  private static createVehicleDataSheet(vehicles: Vehicle[], occurrences: Occurrence[]) {
    return XLSX.utils.json_to_sheet(vehicles.map(v => ({
      'ID': v.id,
      'Doca': v.doca,
      'Placa': v.placa,
      'Lacre': v.lacre,
      'Tipo': v.tipo,
      'Status': v.status,
      'Agendamento': format(v.agendamento, 'dd/MM/yyyy HH:mm'),
      'Tem Ocorrência': occurrences.some(occ => occ.vehicleId === v.id) ? 'Sim' : 'Não',
      'Qtd Ocorrências': occurrences.filter(occ => occ.vehicleId === v.id).length
    })));
  }
}
