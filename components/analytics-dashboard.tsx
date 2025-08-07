"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
} from "recharts"

interface ChartData {
  name: string
  value: number
}

interface AnalyticsDashboardProps {
  vehicleTypeData: ChartData[]
  vehicleStatusData: ChartData[]
  occurrenceTypeData: ChartData[]
  monthlyThroughputData: ChartData[] // NOVO: Dados para o fluxo mensal
}

const COLORS_VEHICLE_TYPE = ["#3b82f6", "#ef4444", "#22c55e", "#a855f7"] // Azul, Vermelho, Verde, Roxo
const COLORS_STATUS = ["#1d4ed8", "#b91c1c", "#16a34a"] // Azul escuro, Vermelho escuro, Verde escuro
const COLORS_OCCURRENCE = ["#f97316", "#ef4444", "#22c55e", "#6b7280", "#8b5cf6"] // Laranja, Vermelho, Verde, Cinza, Roxo
const COLORS_THROUGHPUT = ["#06b6d4", "#6d28d9", "#facc15", "#fb923c", "#a3e635", "#f43f5e", "#8b5cf6", "#22d3ee", "#c084fc", "#fde047", "#fdba74", "#d9f991"] // Cores variadas para meses

export function AnalyticsDashboard({
  vehicleTypeData,
  vehicleStatusData,
  occurrenceTypeData,
  monthlyThroughputData, // NOVO
}: AnalyticsDashboardProps) {
  console.log("[AnalyticsDashboard] Renderizando. Dados de Veículo por Tipo:", vehicleTypeData);
  console.log("[AnalyticsDashboard] Renderizando. Dados de Veículo por Status:", vehicleStatusData);
  console.log("[AnalyticsDashboard] Renderizando. Dados de Ocorrência por Tipo:", occurrenceTypeData);
  console.log("[AnalyticsDashboard] Renderizando. Dados de Fluxo Mensal:", monthlyThroughputData); // NOVO

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Distribuição por Tipo de Veículo</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] relative">
          {console.log("[AnalyticsDashboard] CardContent para Tipo de Veículo renderizado.")}
          <ResponsiveContainer width="100%" height="100%" className="absolute inset-0">
            <PieChart>
              <Pie
                data={vehicleTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {vehicleTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_VEHICLE_TYPE[index % COLORS_VEHICLE_TYPE.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Veículos por Status</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] relative">
          {console.log("[AnalyticsDashboard] CardContent para Veículos por Status renderizado.")}
          <ResponsiveContainer width="100%" height="100%" className="absolute inset-0">
            <BarChart data={vehicleStatusData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" name="Quantidade">
                {vehicleStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_STATUS[index % COLORS_STATUS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Tipos de Ocorrências Registradas</CardTitle>
        </CardHeader>
        <CardContent className="h-[300px] relative">
          {console.log("[AnalyticsDashboard] CardContent para Tipos de Ocorrências renderizado.")}
          <ResponsiveContainer width="100%" height="100%" className="absolute inset-0">
            <PieChart>
              <Pie
                data={occurrenceTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {occurrenceTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_OCCURRENCE[index % COLORS_OCCURRENCE.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* NOVO: Gráfico de Fluxo Mensal de Veículos */}
      <Card className="lg:col-span-2 xl:col-span-3"> {/* Ocupa mais espaço para melhor visualização */}
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Fluxo Mensal de Veículos (Agendamentos)</CardTitle>
        </CardHeader>
        <CardContent className="h-[350px] relative">
          <ResponsiveContainer width="100%" height="100%" className="absolute inset-0">
            <BarChart data={monthlyThroughputData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="value" name="Veículos Agendados">
                {monthlyThroughputData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_THROUGHPUT[index % COLORS_THROUGHPUT.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
