"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Vehicle, Occurrence } from "./vehicle-form"
import { Clock, TrendingUp, AlertTriangle, CheckCircle, Timer, Truck, ClipboardCheck, TrendingDown } from 'lucide-react'
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface ChartData {
  name: string
  value: number
}

interface KPIDashboardProps {
  vehicles: Vehicle[]
  occurrences: Occurrence[]
  finishedVehiclesTrendData: { name: string; "Veículos Finalizados": number }[]; // Novo prop para o gráfico
  onSendVehicle: (vehicleId: string) => void; // Novo prop para a ação de enviar veículo
  lastUnloadEstimate: string | null; // Novo prop para o último tempo estimado
}

export function KPIDashboard({ vehicles, occurrences, finishedVehiclesTrendData, onSendVehicle, lastUnloadEstimate }: KPIDashboardProps) {
  const [selectedVehicleToSend, setSelectedVehicleToSend] = useState<string | null>(null);

  // Cálculos de KPIs
  const totalVehicles = vehicles.length
  const vehiclesInProgress = vehicles.filter(v => v.status === 'Em-Descarga').length
  const vehiclesCompleted = vehicles.filter(v => v.status === 'Finalizado').length
  const vehiclesInYard = vehicles.filter(v => v.status === 'Pátio').length
  const totalOccurrences = occurrences.length

  // Taxa de conclusão
  const completionRate = totalVehicles > 0 ? (vehiclesCompleted / totalVehicles) * 100 : 0

  // Taxa de ocorrências
  const occurrenceRate = totalVehicles > 0 ? (totalOccurrences / totalVehicles) * 100 : 0

  // Eficiência por tipo
  const vehicleTypes = ['Resfriado', 'Congelado', 'Mista', 'Seca']
  const typeStats = vehicleTypes.map(type => ({
    type,
    total: vehicles.filter(v => v.tipo === type).length,
    completed: vehicles.filter(v => v.tipo === type && v.status === 'Finalizado').length
  }))

  // Métricas de Tempo (ajustadas para serem dinâmicas ou "N/A")
  // Para um cálculo real, seria necessário registrar timestamps de entrada/saída/início de descarga.
  const averageProcessingTime = vehiclesCompleted > 0 ? 'N/A (requer dados de tempo)' : '0h 0min'; // Exemplo: '2h 30min'
  const onTimeDeliveryRate = vehiclesCompleted > 0 ? 'N/A (requer dados de tempo)' : '0%'; // Exemplo: '95%'
  const averageWaitingTime = vehiclesInYard > 0 || vehiclesInProgress > 0 ? 'N/A (requer dados de tempo)' : '0h 0min'; // Exemplo: '1h 15min'

  const docasInUse = vehicles.filter(v => v.status === 'Em-Descarga').length
  const totalDocas = 50 // Assumindo 50 docas disponíveis
  const docaUtilization = (docasInUse / totalDocas) * 100

  // Novos KPIs de Qualidade (Simulados)
  // Em um sistema real, 'qualityComplianceRate' viria de dados de inspeção de carga.
  const qualityComplianceRate = totalVehicles > 0 ? (vehiclesCompleted / totalVehicles) * 100 : 0; // Usando completionRate como proxy por enquanto
  const defectRate = totalVehicles > 0 ? (totalOccurrences / totalVehicles) * 100 : 0; // Taxa de ocorrências por veículo

  // Dados para Comparativos Históricos (Simulados)
  // Em um sistema real, esses valores viriam de um banco de dados histórico.
  const prevTotalVehicles = totalVehicles > 5 ? totalVehicles - 2 : 0; // Simula um valor anterior
  const prevCompletionRate = completionRate > 10 ? completionRate - 5 : 0;
  const prevOccurrenceRate = occurrenceRate > 5 ? occurrenceRate + 2 : 0; // Simula um aumento
  const prevDocaUtilization = docaUtilization > 10 ? docaUtilization - 3 : 0;

  // Função auxiliar para exibir o indicador de mudança
  const getChangeIndicator = (current: number, previous: number) => {
    if (previous === 0 && current === 0) return null; // Não mostra mudança se ambos são zero
    if (previous === 0) return <span className="flex items-center text-xs font-medium text-green-500"><TrendingUp className="h-4 w-4" /> Novo</span>; // Se não havia antes e agora tem
    
    const change = current - previous;
    const percentageChange = (change / previous) * 100;
    const isPositive = percentageChange >= 0;
    const icon = isPositive ? <TrendingUp className="h-4 w-4 text-green-500" /> : <TrendingDown className="h-4 w-4 text-red-500" />;
    const textColor = isPositive ? 'text-green-500' : 'text-red-500';
    
    return (
      <span className={`flex items-center text-xs font-medium ${textColor}`}>
        {icon} {Math.abs(percentageChange).toFixed(1)}% vs. anterior
      </span>
    );
  };

  const handleSendButtonClick = () => {
    if (selectedVehicleToSend) {
      onSendVehicle(selectedVehicleToSend);
      setSelectedVehicleToSend(null); // Limpa a seleção após enviar
    } else {
      alert("Por favor, selecione um veículo para enviar.");
    }
  };

  const vehiclesAvailableForSend = vehicles.filter(v => v.status === 'Em-Descarga' || v.status === 'Pátio');

  console.log("[KPIDashboard] Renderizando. Dados de Veículos Finalizados por Dia:", finishedVehiclesTrendData);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Dashboard de KPIs</h2>
      
      {/* KPIs Principais com Comparativos Históricos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Veículos Totais</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalVehicles}</div>
            <p className="text-xs text-muted-foreground">Total no sistema</p>
            {getChangeIndicator(totalVehicles, prevTotalVehicles)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Taxa de Conclusão</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completionRate.toFixed(1)}%</div>
            <Progress value={completionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {vehiclesCompleted} de {totalVehicles} finalizados
            </p>
            {getChangeIndicator(completionRate, prevCompletionRate)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Taxa de Ocorrências</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{occurrenceRate.toFixed(1)}%</div>
            <Progress value={occurrenceRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {totalOccurrences} ocorrências registradas
            </p>
            {getChangeIndicator(occurrenceRate, prevOccurrenceRate)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Utilização de Docas</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{docaUtilization.toFixed(1)}%</div>
            <Progress value={docaUtilization} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {docasInUse} de {totalDocas} docas em uso
            </p>
            {getChangeIndicator(docaUtilization, prevDocaUtilization)}
          </CardContent>
        </Card>
      </div>

      {/* Novos KPIs de Qualidade (Simulados) */}
      <h3 className="text-xl font-bold text-foreground mt-8">KPIs de Qualidade</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Taxa de Conformidade de Carga</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{qualityComplianceRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Percentual de veículos finalizados sem ocorrências. (Simulado)
            </p>
            {getChangeIndicator(qualityComplianceRate, qualityComplianceRate > 5 ? qualityComplianceRate - 3 : 0)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-foreground">Taxa de Defeitos (Ocorrências)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{defectRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Ocorrências registradas por veículo. (Simulado)
            </p>
            {getChangeIndicator(defectRate, defectRate > 2 ? defectRate - 1 : 0)}
          </CardContent>
        </Card>
      </div>

      {/* Gráfico de Tendência de Veículos Finalizados */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Veículos Finalizados por Dia (Últimos 7 Dias)</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] relative">
          {console.log("[KPIDashboard] CardContent para Veículos Finalizados por Dia renderizado.")}
          <ResponsiveContainer width="100%" height="100%" className="absolute inset-0">
            <BarChart data={finishedVehiclesTrendData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Veículos Finalizados" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Ação de "Mandar Veículo" */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Ação Rápida: Finalizar Veículo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">Selecione um veículo para alterar seu status para "Finalizado" e obter um tempo estimado de descarga.</p>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <Select value={selectedVehicleToSend || ""} onValueChange={setSelectedVehicleToSend}>
              <SelectTrigger className="w-full sm:w-[250px]">
                <SelectValue placeholder="Selecione um veículo" />
              </SelectTrigger>
              <SelectContent>
                {vehiclesAvailableForSend.length === 0 ? (
                  <SelectItem value="no-vehicles" disabled>Nenhum veículo em processo</SelectItem>
                ) : (
                  vehiclesAvailableForSend.map(v => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.placa} (Doca: {v.doca}, Status: {v.status})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <Button onClick={handleSendButtonClick} disabled={!selectedVehicleToSend || vehiclesAvailableForSend.length === 0}>
              Mandar Veículo
            </Button>
          </div>
          {lastUnloadEstimate && (
            <div className="mt-4 p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-md">
              <p className="font-semibold">Último Veículo Finalizado:</p>
              <p>Tempo estimado de descarga: <strong>{lastUnloadEstimate}</strong></p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status Detalhado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Status dos Veículos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm">Em Descarga</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-bold">{vehiclesInProgress}</span>
                <Badge variant="secondary">{totalVehicles > 0 ? ((vehiclesInProgress / totalVehicles) * 100).toFixed(0) : 0}%</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-red-500 rounded-full"></div>
                <span className="text-sm">No Pátio</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-bold">{vehiclesInYard}</span>
                <Badge variant="secondary">{totalVehicles > 0 ? ((vehiclesInYard / totalVehicles) * 100).toFixed(0) : 0}%</Badge>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                <span className="text-sm">Finalizados</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-bold">{vehiclesCompleted}</span>
                <Badge variant="secondary">{totalVehicles > 0 ? ((vehiclesCompleted / totalVehicles) * 100).toFixed(0) : 0}%</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-foreground">Eficiência por Tipo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {typeStats.map((stat) => (
              <div key={stat.type} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{stat.type}</span>
                  <span className="text-sm text-muted-foreground">
                    {stat.completed}/{stat.total}
                  </span>
                </div>
                <Progress
                  value={stat.total > 0 ? (stat.completed / stat.total) * 100 : 0}
                  className="h-2"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Métricas de Tempo */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center space-x-2 text-foreground">
            <Timer className="h-5 w-5" />
            <span>Métricas de Tempo</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{averageProcessingTime}</div>
              <p className="text-sm text-muted-foreground">Tempo Médio de Descarga</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{onTimeDeliveryRate}</div>
              <p className="text-sm text-muted-foreground">Entregas no Prazo</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{averageWaitingTime}</div>
              <p className="text-sm text-muted-foreground">Tempo Médio de Espera</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
