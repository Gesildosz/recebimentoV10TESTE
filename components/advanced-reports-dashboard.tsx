"use client"

import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CalendarIcon, Download, FileSpreadsheet, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock, BarChart3, ImageIcon } from 'lucide-react'
import { format } from "date-fns"
import { ptBR } from 'date-fns/locale'
import { cn } from "@/lib/utils"
import { Vehicle, Occurrence } from '@/types/vehicle'
import { Dock } from '@/types/dock'
import { ReportFilter, DailyProductivityTrend, DailyUnloadTimeTrend } from '@/types/reports'
import { ReportGenerator } from '@/utils/reportGenerator'
import { ExcelExporter } from '@/utils/excelExporter'
import html2canvas from 'html2canvas';
import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts"

interface AdvancedReportsDashboardProps {
  vehicles: Vehicle[]
  occurrences: Occurrence[]
  docks: Dock[]
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export function AdvancedReportsDashboard({ vehicles, occurrences, docks }: AdvancedReportsDashboardProps) {
  const [activeTab, setActiveTab] = useState('productivity')
  const [filter, setFilter] = useState<ReportFilter>({})
  const [startDate, setStartDate] = useState<Date>()
  const [endDate, setEndDate] = useState<Date>()
  const [selectedDocks, setSelectedDocks] = useState<string[]>([])
  const [selectedVehicleTypes, setSelectedVehicleTypes] = useState<string[]>([])
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [selectedOccurrenceTypes, setSelectedOccurrenceTypes] = useState<string[]>([])

  const reportGenerator = useMemo(() => 
    new ReportGenerator(vehicles, occurrences, docks), 
    [vehicles, occurrences, docks]
  )

  const currentFilter = useMemo(() => ({
    startDate,
    endDate,
    dockIds: selectedDocks.length > 0 ? selectedDocks : undefined,
    vehicleTypes: selectedVehicleTypes.length > 0 ? selectedVehicleTypes : undefined,
    statuses: selectedStatuses.length > 0 ? selectedStatuses : undefined,
    occurrenceTypes: selectedOccurrenceTypes.length > 0 ? selectedOccurrenceTypes : undefined
  }), [startDate, endDate, selectedDocks, selectedVehicleTypes, selectedStatuses, selectedOccurrenceTypes])

  const productivityReport = useMemo(() => 
    reportGenerator.generateProductivityReport(currentFilter), 
    [reportGenerator, currentFilter]
  )

  const unloadTimeReport = useMemo(() => 
    reportGenerator.generateUnloadTimeReport(currentFilter), 
    [reportGenerator, currentFilter]
  )

  const occurrenceReport = useMemo(() => 
    reportGenerator.generateOccurrenceReport(currentFilter), 
    [reportGenerator, currentFilter]
  )

  const executiveMetrics = useMemo(() => 
    reportGenerator.generateExecutiveMetrics(currentFilter), 
    [reportGenerator, currentFilter]
  )

  const dailyProductivityTrend = useMemo(() =>
    reportGenerator.generateDailyProductivityTrend(currentFilter),
    [reportGenerator, currentFilter]
  )

  const dailyUnloadTimeTrend = useMemo(() =>
    reportGenerator.generateDailyUnloadTimeTrend(currentFilter),
    [reportGenerator, currentFilter]
  )

  const handleDockSelection = (dockId: string, checked: boolean) => {
    if (checked) {
      setSelectedDocks(prev => [...prev, dockId])
    } else {
      setSelectedDocks(prev => prev.filter(id => id !== dockId))
    }
  }

  const handleVehicleTypeSelection = (type: string, checked: boolean) => {
    if (checked) {
      setSelectedVehicleTypes(prev => [...prev, type])
    } else {
      setSelectedVehicleTypes(prev => prev.filter(t => t !== type))
    }
  }

  const handleStatusSelection = (status: string, checked: boolean) => {
    if (checked) {
      setSelectedStatuses(prev => [...prev, status])
    } else {
      setSelectedStatuses(prev => prev.filter(s => s !== status))
    }
  }

  const handleOccurrenceTypeSelection = (type: string, checked: boolean) => {
    if (checked) {
      setSelectedOccurrenceTypes(prev => [...prev, type])
    } else {
      setSelectedOccurrenceTypes(prev => prev.filter(t => t !== type))
    }
  }

  const clearFilters = () => {
    setStartDate(undefined)
    setEndDate(undefined)
    setSelectedDocks([])
    setSelectedVehicleTypes([])
    setSelectedStatuses([])
    setSelectedOccurrenceTypes([])
  }

  const exportProductivityReport = () => {
    ExcelExporter.exportProductivityReport(productivityReport)
  }

  const exportUnloadTimeReport = () => {
    ExcelExporter.exportUnloadTimeReport(unloadTimeReport)
  }

  const exportOccurrenceReport = () => {
    ExcelExporter.exportOccurrenceReport(occurrenceReport)
  }

  const exportExecutiveReport = () => {
    ExcelExporter.exportExecutiveReport(executiveMetrics, vehicles, occurrences)
  }

  const exportCompleteReport = () => {
    ExcelExporter.exportCompleteReport(
      vehicles,
      occurrences,
      productivityReport,
      unloadTimeReport,
      occurrenceReport,
      executiveMetrics
    )
  }

  const groupedUnloadTimeTrend = useMemo(() => {
    const grouped: { [key: string]: DailyUnloadTimeTrend[] } = {};
    dailyUnloadTimeTrend.forEach(item => {
      if (!grouped[item.vehicleType]) {
        grouped[item.vehicleType] = [];
      }
      grouped[item.vehicleType].push(item);
    });
    return grouped;
  }, [dailyUnloadTimeTrend]);

  // Função para exportar gráfico como imagem
  const exportChartAsImage = async (chartId: string, filename: string) => {
    const chartElement = document.getElementById(chartId);
    if (chartElement) {
      try {
        const canvas = await html2canvas(chartElement, {
          useCORS: true,
          scale: 2,
        });
        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (error) {
        console.error("Erro ao exportar o gráfico:", error);
        alert("Não foi possível exportar o gráfico. Verifique o console para mais detalhes.");
      }
    } else {
      console.warn(`Elemento com ID '${chartId}' não encontrado para exportação.`);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filtros */}
        <Card className="w-full lg:w-1/3">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Filtros de Relatório</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filtro de Data */}
            <div className="space-y-2">
              <Label className="text-foreground">Período</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("flex-1 justify-start text-left font-normal", !startDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "dd/MM/yyyy") : "Data inicial"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("flex-1 justify-start text-left font-normal", !endDate && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "dd/MM/yyyy") : "Data final"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Filtro de Docas */}
            <div className="space-y-2">
              <Label className="text-foreground">Docas</Label>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {Array.from({ length: 10 }, (_, i) => {
                  const dockId = String(i + 1).padStart(2, '0')
                  return (
                    <div key={dockId} className="flex items-center space-x-2">
                      <Checkbox
                        id={`dock-${dockId}`}
                        checked={selectedDocks.includes(dockId)}
                        onCheckedChange={(checked) => handleDockSelection(dockId, checked as boolean)}
                      />
                      <Label htmlFor={`dock-${dockId}`} className="text-sm text-foreground">Doca {dockId}</Label>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Filtro de Tipos de Veículo */}
            <div className="space-y-2">
              <Label className="text-foreground">Tipos de Veículo</Label>
              {['Resfriado', 'Congelado', 'Mista', 'Seca'].map(type => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`type-${type}`}
                    checked={selectedVehicleTypes.includes(type)}
                    onCheckedChange={(checked) => handleVehicleTypeSelection(type, checked as boolean)}
                  />
                  <Label htmlFor={`type-${type}`} className="text-sm text-foreground">{type}</Label>
                </div>
              ))}
            </div>

            {/* Filtro de Status */}
            <div className="space-y-2">
              <Label className="text-foreground">Status</Label>
              {['Em-Descarga', 'Pátio', 'Finalizado'].map(status => (
                <div key={status} className="flex items-center space-x-2">
                  <Checkbox
                    id={`status-${status}`}
                    checked={selectedStatuses.includes(status)}
                    onCheckedChange={(checked) => handleStatusSelection(status, checked as boolean)}
                  />
                  <Label htmlFor={`status-${status}`} className="text-sm text-foreground">{status}</Label>
                </div>
              ))}
            </div>

            <Button variant="outline" onClick={clearFilters} className="w-full">
              Limpar Filtros
            </Button>
          </CardContent>
        </Card>

        {/* Métricas Executivas */}
        <Card className="w-full lg:w-2/3">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="h-6 w-6" />
              Resumo Executivo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-200">
                  {executiveMetrics.totalVehiclesProcessed}
                </div>
                <div className="text-sm text-blue-600 dark:text-blue-300">Veículos Processados</div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-200">
                  {Math.round(executiveMetrics.averageProcessingTime)}min
                </div>
                <div className="text-sm text-green-600 dark:text-green-300">Tempo Médio</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-200">
                  {executiveMetrics.onTimeDeliveryRate.toFixed(1)}%
                </div>
                <div className="text-sm text-yellow-600 dark:text-yellow-300">Entregas no Prazo</div>
              </div>
              <div className="text-center p-4 bg-red-50 dark:bg-red-900 rounded-lg">
                <div className="text-2xl font-bold text-red-600 dark:text-red-200">
                  {executiveMetrics.occurrenceRate.toFixed(1)}%
                </div>
                <div className="text-sm text-red-600 dark:text-red-300">Taxa de Ocorrências</div>
              </div>
            </div>

            {executiveMetrics.criticalIssues.length > 0 && (
              <div className="mt-4 p-4 bg-red-50 dark:bg-red-900 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span className="font-semibold text-red-600">Questões Críticas</span>
                </div>
                <ul className="list-disc list-inside space-y-1">
                  {executiveMetrics.criticalIssues.map((issue, index) => (
                    <li key={index} className="text-sm text-red-600">{issue}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={exportExecutiveReport} className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                Exportar Resumo Executivo
              </Button>
              <Button onClick={exportCompleteReport} variant="outline" className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Exportar Relatório Completo
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Relatórios Detalhados */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          <TabsTrigger value="productivity">Produtividade por Doca</TabsTrigger>
          <TabsTrigger value="unload-time">Tempo de Descarga</TabsTrigger>
          <TabsTrigger value="occurrences">Análise de Ocorrências</TabsTrigger>
        </TabsList>

        <TabsContent value="productivity" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold text-foreground">Relatório de Produtividade por Doca</CardTitle>
              <Button onClick={exportProductivityReport} className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                Exportar Excel
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Eficiência por Doca</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('efficiency-bar-chart', 'eficiencia_por_doca.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="efficiency-bar-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={productivityReport.slice(0, 10)}>
                        <XAxis dataKey="dockName" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="efficiency" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Utilização por Doca</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('utilization-bar-chart', 'utilizacao_por_doca.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="utilization-bar-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={productivityReport.slice(0, 10)}>
                        <XAxis dataKey="dockName" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="utilizationRate" fill="#82ca9d" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {dailyProductivityTrend.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Eficiência Média Diária</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('daily-productivity-line-chart', 'eficiencia_media_diaria.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="daily-productivity-line-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={dailyProductivityTrend}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="averageEfficiency" stroke="#8884d8" name="Eficiência Média (%)" />
                        <Line type="monotone" dataKey="averageUtilization" stroke="#82ca9d" name="Utilização Média (%)" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Dados Detalhados</h3>
                <div className="overflow-x-auto md:overflow-x-visible">
                  <Table>
                    <TableHeader className="sr-only md:not-sr-only">
                      <TableRow>
                        <TableHead>Doca</TableHead>
                        <TableHead>Total Veículos</TableHead>
                        <TableHead>Tempo Médio (min)</TableHead>
                        <TableHead>Ocorrências</TableHead>
                        <TableHead>Eficiência</TableHead>
                        <TableHead>Utilização</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productivityReport.map((dock) => (
                        <TableRow key={dock.dockId} className="block md:table-row border-b md:border-none mb-4 md:mb-0 p-4 md:p-0 rounded-lg shadow-sm md:shadow-none bg-card md:bg-transparent">
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Doca:'] before:float-left before:font-semibold before:md:content-none">
                            <span className="md:hidden font-medium">{dock.dockName}</span>
                            <span className="hidden md:inline">{dock.dockName}</span>
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Total_Veículos:'] before:float-left before:font-semibold before:md:content-none">
                            {dock.totalVehicles}
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Tempo_Médio_(min):'] before:float-left before:font-semibold before:md:content-none">
                            {Math.round(dock.averageUnloadTime)}
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Ocorrências:'] before:float-left before:font-semibold before:md:content-none">
                            {dock.totalOccurrences}
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Eficiência:'] before:float-left before:font-semibold before:md:content-none">
                            <div className="flex items-center gap-2 justify-end md:justify-start">
                              <Progress value={dock.efficiency} className="w-16" />
                              <span className="text-sm">{dock.efficiency.toFixed(1)}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Utilização:'] before:float-left before:font-semibold before:md:content-none">
                            <Badge variant={dock.utilizationRate > 80 ? "default" : dock.utilizationRate > 50 ? "secondary" : "destructive"}>
                              {dock.utilizationRate.toFixed(1)}%
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="unload-time" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold text-foreground">Análise de Tempo de Descarga</CardTitle>
              <Button onClick={exportUnloadTimeReport} className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                Exportar Excel
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Tempo Médio por Tipo</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('avg-time-bar-chart', 'tempo_medio_por_tipo.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="avg-time-bar-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={unloadTimeReport}>
                        <XAxis dataKey="vehicleType" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="averageTime" fill="#ffc658" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Distribuição de Veículos</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('vehicle-distribution-pie-chart', 'distribuicao_veiculos.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="vehicle-distribution-pie-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={unloadTimeReport}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="totalVehicles"
                          nameKey="vehicleType"
                        >
                          {unloadTimeReport.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {Object.keys(groupedUnloadTimeTrend).length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Tempo Médio de Descarga Diário por Tipo</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('daily-unload-time-line-chart', 'tempo_medio_descarga_diario.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="daily-unload-time-line-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={dailyUnloadTimeTrend}>
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        {Object.keys(groupedUnloadTimeTrend).map((type, index) => (
                          <Line
                            key={type}
                            type="monotone"
                            dataKey="averageTime"
                            stroke={COLORS[index % COLORS.length]}
                            name={type}
                            dot={false}
                            data={dailyUnloadTimeTrend.filter(item => item.vehicleType === type)}
                          />
                        ))}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Estatísticas Detalhadas</h3>
                <div className="overflow-x-auto md:overflow-x-visible">
                  <Table>
                    <TableHeader className="sr-only md:not-sr-only">
                      <TableRow>
                        <TableHead>Tipo de Veículo</TableHead>
                        <TableHead>Tempo Médio</TableHead>
                        <TableHead>Tempo Mínimo</TableHead>
                        <TableHead>Tempo Máximo</TableHead>
                        <TableHead>Total Veículos</TableHead>
                        <TableHead>Desvio Padrão</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {unloadTimeReport.map((report) => (
                        <TableRow key={report.vehicleType} className="block md:table-row border-b md:border-none mb-4 md:mb-0 p-4 md:p-0 rounded-lg shadow-sm md:shadow-none bg-card md:bg-transparent">
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Tipo_de_Veículo:'] before:float-left before:font-semibold before:md:content-none">
                            <span className="md:hidden font-medium">{report.vehicleType}</span>
                            <span className="hidden md:inline">{report.vehicleType}</span>
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Tempo_Médio:'] before:float-left before:font-semibold before:md:content-none">
                            {Math.round(report.averageTime)} min
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Tempo_Mínimo:'] before:float-left before:font-semibold before:md:content-none">
                            {Math.round(report.minTime)} min
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Tempo_Máximo:'] before:float-left before:font-semibold before:md:content-none">
                            {Math.round(report.maxTime)} min
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Total_Veículos:'] before:float-left before:font-semibold before:md:content-none">
                            {report.totalVehicles}
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Desvio_Padrão:'] before:float-left before:font-semibold before:md:content-none">
                            {Math.round(report.standardDeviation)} min
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="occurrences" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl font-bold text-foreground">Análise de Ocorrências</CardTitle>
              <Button onClick={exportOccurrenceReport} className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                Exportar Excel
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Distribuição por Tipo</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('occurrence-distribution-pie-chart', 'distribuicao_ocorrencias.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="occurrence-distribution-pie-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={occurrenceReport}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                          nameKey="occurrenceType"
                        >
                          {occurrenceReport.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">Peso Total por Tipo</h3>
                    <Button variant="outline" size="sm" onClick={() => exportChartAsImage('occurrence-weight-bar-chart', 'peso_total_ocorrencias.png')}>
                      <ImageIcon className="h-4 w-4 mr-2" /> Exportar
                    </Button>
                  </div>
                  <div id="occurrence-weight-bar-chart">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={occurrenceReport}>
                        <XAxis dataKey="occurrenceType" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="totalWeight" fill="#ff7300" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4 text-foreground">Dados das Ocorrências</h3>
                <div className="overflow-x-auto md:overflow-x-visible">
                  <Table>
                    <TableHeader className="sr-only md:not-sr-only">
                      <TableRow>
                        <TableHead>Tipo de Ocorrência</TableHead>
                        <TableHead>Quantidade</TableHead>
                        <TableHead>Percentual</TableHead>
                        <TableHead>Peso Total (kg)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {occurrenceReport.map((report) => (
                        <TableRow key={report.occurrenceType} className="block md:table-row border-b md:border-none mb-4 md:mb-0 p-4 md:p-0 rounded-lg shadow-sm md:shadow-none bg-card md:bg-transparent">
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Tipo_de_Ocorrência:'] before:float-left before:font-semibold before:md:content-none">
                            <span className="md:hidden font-medium">{report.occurrenceType}</span>
                            <span className="hidden md:inline">{report.occurrenceType}</span>
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Quantidade:'] before:float-left before:font-semibold before:md:content-none">
                            {report.count}
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Percentual:'] before:float-left before:font-semibold before:md:content-none">
                            <Badge variant={report.percentage > 30 ? "destructive" : report.percentage > 15 ? "secondary" : "default"}>
                              {report.percentage.toFixed(1)}%
                            </Badge>
                          </TableCell>
                          <TableCell className="block md:table-cell text-right md:text-left before:content-['Peso_Total_(kg):'] before:float-left before:font-semibold before:md:content-none">
                            {report.totalWeight.toFixed(2)} kg
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
