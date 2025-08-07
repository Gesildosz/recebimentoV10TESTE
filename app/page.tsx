"use client"

import React, { useEffect, useCallback } from "react"
import { DashboardCards } from "../components/dashboard-cards"
import { VehicleForm } from "../components/vehicle-form"
import { VehicleTable } from "../components/vehicle-table"
import { IntroductionModal } from "../components/introduction-modal"
import { VehicleListModal } from "../components/vehicle-list-modal"
import { AnalyticsDashboard } from "../components/analytics-dashboard"
import { KPIDashboard } from "../components/kpi-dashboard"
import { Header } from "../components/header"
import { LoginForm } from "../components/login-form"
import { useAuth } from "../contexts/auth-context"
import { useNotifications } from "../contexts/notification-context"
import { TruckIcon, SnowflakeIcon, ThermometerIcon, PartyPopperIcon, TruckIcon as TruckLoadingIcon, ParkingSquareIcon, CheckCircleIcon, AlertTriangleIcon } from 'lucide-react'
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { Document } from "@/types/document"
import { format, parseISO, isSameDay, subDays } from "date-fns"
import { VehicleSelectionModal } from "@/components/vehicle-selection-modal"
import { OccurrenceModal } from "../components/occurrence-modal"
import { Dock } from "@/types/dock"
import { DockSchedule } from "@/components/dock-schedule"
import { UserManagementDashboard } from "@/components/user-management-dashboard"
import { ViewVehicleModal } from "@/components/view-vehicle-modal"
import { VehicleHistoryModal } from "@/components/vehicle-history-modal"
import { Vehicle, Occurrence, VehicleHistoryEntry, OccurrenceItem } from "@/types/vehicle"
import { AdvancedReportsDashboard } from "../components/advanced-reports-dashboard"
import { getSupabaseClient } from "@/lib/supabase" // Importar o cliente Supabase

// Interface para rastrear veículos finalizados por dia
interface DailyFinishedVehicles {
  date: string; // Data no formato 'dd/MM'
  count: number; // Número de veículos finalizados nesse dia
}

export default function Page() {
  const { isAuthenticated, isLoading, user } = useAuth()
  const { addNotification } = useNotifications()
  const supabase = getSupabaseClient()

  // Estados para dados do banco de dados
  const [vehicles, setVehicles] = React.useState<Vehicle[]>([])
  const [occurrences, setOccurrences] = React.useState<Occurrence[]>([])
  const [docks, setDocks] = React.useState<Dock[]>([])
  const [allDocuments, setAllDocuments] = React.useState<Document[]>([])

  // Estados de UI
  const [showIntroductionModal, setShowIntroductionModal] = React.useState(true)
  const [editingVehicle, setEditingVehicle] = React.useState<Vehicle | null>(null)
  const [isVehicleListModalOpen, setIsVehicleListModalOpen] = React.useState(false)
  const [vehicleListModalTitle, setVehicleListModalTitle] = React.useState("")
  const [vehiclesForModal, setVehiclesForModal] = React.useState<Vehicle[]>([])
  const [lastUnloadEstimate, setLastUnloadEstimate] = React.useState<string | null>(null);
  const [dailyFinishedVehicles, setDailyFinishedVehicles] = React.useState<DailyFinishedVehicles[]>([]);
  const [isVehicleSelectionModalOpen, setIsVehicleSelectionModalOpen] = React.useState(false);
  const [selectedVehicleForOccurrence, setSelectedVehicleForOccurrence] = React.useState<Vehicle | null>(null);
  const [isViewVehicleDetailsModalOpen, setIsViewVehicleDetailsModalOpen] = React.useState(false);
  const [selectedVehicleForDetails, setSelectedVehicleForDetails] = React.useState<Vehicle | null>(null);
  const [isVehicleHistoryModalOpen, setIsVehicleHistoryModalOpen] = React.useState(false);
  const [selectedVehicleForHistory, setSelectedVehicleForHistory] = React.useState<Vehicle | null>(null);
  const [activeTab, setActiveTab] = React.useState('overview');
  const [pendingNotification, setPendingNotification] = React.useState<{
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  } | null>(null);

  // Função para parsear datas do Supabase (string ISO) para objetos Date
  const parseDates = <T extends Record<string, any>>(item: T, dateFields: string[]): T => {
    const newItem = { ...item };
    dateFields.forEach(field => {
      if (newItem[field] && typeof newItem[field] === 'string') {
        newItem[field] = parseISO(newItem[field]);
      }
    });
    return newItem;
  };

  // Função para buscar todos os dados do Supabase
  const fetchData = useCallback(async () => {
    console.log("[Page] fetchData - Iniciando busca de dados do Supabase...");
    try {
      const { data: vehiclesData, error: vehiclesError } = await supabase.from('vehicles').select('*');
      const { data: occurrencesData, error: occurrencesError } = await supabase.from('occurrences').select('*');
      const { data: docksData, error: docksError } = await supabase.from('docks').select('*');
      const { data: documentsData, error: documentsError } = await supabase.from('documents').select('*');
      const { data: occurrenceItemsData, error: occurrenceItemsError } = await supabase.from('occurrence_items').select('*');

      if (vehiclesError) throw vehiclesError;
      if (occurrencesError) throw occurrencesError;
      if (docksError) throw docksError;
      if (documentsError) throw documentsError;
      if (occurrenceItemsError) throw occurrenceItemsError;

      // Parsear datas e JSONB para objetos corretos
      const parsedVehicles: Vehicle[] = vehiclesData.map((v: any) => parseDates(v, ['entry_time', 'exit_time', 'agendamento', 'scheduled_exit_time'])).map((v: any) => ({
        id: v.id,
        placa: v.license_plate,
        tipo: v.type,
        status: v.status,
        entryTime: v.entry_time,
        exitTime: v.exit_time,
        doca: v.dock_id,
        cargoWeight: v.cargo_weight,
        driverName: v.driver_name,
        agendamento: v.agendamento,
        scheduledExitTime: v.scheduled_exit_time,
        lacre: v.lacre,
        temperatura: v.temperatura,
        history: v.history || [],
      }));

      const parsedOccurrences: Occurrence[] = occurrencesData.map((o: any) => {
        const items = occurrenceItemsData.filter((item: any) => item.occurrence_id === o.id)
          .map((item: any) => parseDates(item, ['validade_etiqueta']))
          .map((item: any) => ({
            codigo: item.codigo,
            descricao: item.descricao,
            sif: item.sif,
            validadeEtiqueta: item.validade_etiqueta,
            quantidade: item.quantidade,
            pesoPorItem: item.peso_por_item,
            tipoPeso: item.tipo_peso,
            pesoTotalItem: item.peso_total_item,
          }));

        return {
          id: o.id,
          vehicleId: o.vehicle_id,
          tipoOcorrencia: o.type,
          description: o.description,
          registroData: parseISO(o.date),
          weightImpact: o.weight_impact,
          dockId: o.dock_id,
          items: items,
          pesoTotalGeral: o.peso_total_geral,
        };
      });

      const parsedDocks: Dock[] = docksData.map((d: any) => parseDates(d, ['scheduled_time', 'estimated_completion'])).map((d: any) => ({
        id: d.id,
        name: d.name,
        status: d.status,
        scheduledVehicleId: d.scheduled_vehicle_id,
        scheduledTime: d.scheduled_time,
        estimatedCompletion: d.estimated_completion,
        type: d.type,
      }));

      const parsedDocuments: Document[] = documentsData.map((doc: any) => parseDates(doc, ['upload_date'])).map((doc: any) => ({
        id: doc.id,
        recordId: doc.record_id,
        recordType: doc.record_type,
        filename: doc.filename,
        fileType: doc.file_type,
        fileSize: doc.file_size,
        uploadDate: doc.upload_date,
        url: doc.url,
      }));

      setVehicles(parsedVehicles);
      setOccurrences(parsedOccurrences);
      setDocks(parsedDocks);
      setAllDocuments(parsedDocuments);

      console.log("[Page] fetchData - Dados carregados com sucesso.");
    } catch (error: any) {
      console.error("[Page] Erro ao buscar dados do Supabase:", error.message);
      addNotification({
        type: 'error',
        title: 'Erro de Carregamento',
        message: `Falha ao carregar dados: ${error.message}.`
      });
    }
  }, [supabase, addNotification]);

  // Efeito para carregar dados na montagem do componente
  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  // Efeito para processar notificações pendentes
  useEffect(() => {
    if (pendingNotification) {
      addNotification(pendingNotification);
      setPendingNotification(null);
    }
  }, [pendingNotification, addNotification]);

  // Inicializa o array de dias para o gráfico (últimos 7 dias)
  useEffect(() => {
    const today = new Date();
    const last7Days: DailyFinishedVehicles[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const formattedDate = format(date, 'dd/MM');
      last7Days.push({ date: formattedDate, count: 0 }); // Inicia com 0
    }
    setDailyFinishedVehicles(last7Days);
  }, []);

  // Atualiza dailyFinishedVehicles com base nos veículos finalizados
  useEffect(() => {
    const updatedDailyCounts: { [key: string]: number } = {};
    vehicles.forEach(v => {
      if (v.status === 'Finalizado' && v.exitTime) {
        const dateKey = format(v.exitTime, 'dd/MM');
        updatedDailyCounts[dateKey] = (updatedDailyCounts[dateKey] || 0) + 1;
      }
    });

    setDailyFinishedVehicles(prev => {
      const newDailyFinished = prev.map(day => ({
        ...day,
        count: updatedDailyCounts[day.date] || 0
      }));
      // Adiciona dias que podem ter sido finalizados fora do range inicial de 7 dias, se necessário
      Object.keys(updatedDailyCounts).forEach(dateKey => {
        if (!newDailyFinished.some(day => day.date === dateKey)) {
          newDailyFinished.push({ date: dateKey, count: updatedDailyCounts[dateKey] });
        }
      });
      return newDailyFinished.sort((a, b) => {
        const [dayA, monthA] = a.date.split('/').map(Number);
        const [dayB, monthB] = b.date.split('/').map(Number);
        const dateObjA = new Date(new Date().getFullYear(), monthA - 1, dayA);
        const dateObjB = new Date(new Date().getFullYear(), monthB - 1, dayB);
        return dateObjA.getTime() - dateObjB.getTime();
      });
    });
  }, [vehicles]);


  const receiptCards = React.useMemo(() => {
    const totalDescarga = vehicles.filter(v => v.status === 'Em-Descarga').length;
    const totalCongelado = vehicles.filter(v => v.tipo === 'Congelado').length;
    const totalResfriado = vehicles.filter(v => v.tipo === 'Resfriado').length;
    const totalMista = vehicles.filter(v => v.tipo === 'Mista').length;

    return [
      { title: "Veículos em Descarga (Recebimento)", value: totalDescarga, variant: "warning", icon: TruckIcon },
      { title: "Congelado", value: totalCongelado, variant: "primary", icon: SnowflakeIcon },
      { title: "Resfriado", value: totalResfriado, variant: "success", icon: ThermometerIcon },
      { title: "Mista", value: totalMista, variant: "info", icon: PartyPopperIcon },
    ]
  }, [vehicles])

  const statusCards = React.useMemo(() => {
    const emDescargaCount = vehicles.filter(v => v.status === 'Em-Descarga').length;
    const patioCount = vehicles.filter(v => v.status === 'Pátio').length;
    const finalizadoCount = vehicles.filter(v => v.status === 'Finalizado').length;
    const ocorrenciaCount = occurrences.length;

    return [
      { title: "Em-Descarga", value: emDescargaCount, variant: "primary", icon: TruckLoadingIcon },
      { title: "Pátio", value: patioCount, variant: "warning", icon: ParkingSquareIcon },
      { title: "Finalizado", value: finalizadoCount, variant: "success", icon: CheckCircleIcon },
      { title: "Ocorrência", value: ocorrenciaCount, variant: "info", icon: AlertTriangleIcon },
    ]
  }, [vehicles, occurrences])

  // Dados para gráficos
  const vehicleTypeData = React.useMemo(() => {
    const types = ['Resfriado', 'Congelado', 'Mista', 'Seca'];
    const data = types.map(type => ({
      name: type,
      value: vehicles.filter(v => v.tipo === type).length,
    }));
    return data;
  }, [vehicles]);

  const vehicleStatusData = React.useMemo(() => {
    const statuses = ['Em-Descarga', 'Pátio', 'Finalizado'];
    const data = statuses.map(status => ({
      name: status,
      value: vehicles.filter(v => v.status === status).length,
    }));
    return data;
  }, [vehicles]);

  const occurrenceTypeData = React.useMemo(() => {
    const occurrenceTypes = ['Avaria', 'Falta', 'Sobra', 'Shelf', 'Inversão'];
    const data = occurrenceTypes.map(type => ({
      name: type,
      value: occurrences.filter(occ => occ.tipoOcorrencia === type).length,
    }));
    return data;
  }, [occurrences]);

  const finishedVehiclesTrendData = React.useMemo(() => {
    const data = dailyFinishedVehicles.map(day => ({
      name: day.date,
      "Veículos Finalizados": day.count
    }));
    return data;
  }, [dailyFinishedVehicles]);

  const monthlyVehicleThroughputData = React.useMemo(() => {
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    const monthlyCounts: { [key: string]: number } = {};

    // Initialize counts for the last 12 months
    for (let i = 0; i < 12; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthYear = `${monthNames[date.getMonth()]}/${date.getFullYear().toString().slice(-2)}`;
      monthlyCounts[monthYear] = 0;
    }

    vehicles.forEach(vehicle => {
      if (vehicle.agendamento) {
        const monthYear = `${monthNames[vehicle.agendamento.getMonth()]}/${vehicle.agendamento.getFullYear().toString().slice(-2)}`;
        if (monthlyCounts[monthYear] !== undefined) {
          monthlyCounts[monthYear]++;
        }
      }
    });

    const data = Object.keys(monthlyCounts)
      .map(key => ({ name: key, value: monthlyCounts[key] }))
      .sort((a, b) => {
        const [monthA, yearA] = a.name.split('/');
        const [monthB, yearB] = b.name.split('/');
        const dateA = new Date(`01 ${monthA} ${yearA}`);
        const dateB = new Date(`01 ${monthB} ${yearB}`);
        return dateA.getTime() - dateB.getTime();
      });

    return data;
  }, [vehicles]);


  const handleSaveVehicle = async (vehicleToSave: Omit<Vehicle, 'history'>) => {
    console.log("[Page] handleSaveVehicle - START - Vehicle to save:", vehicleToSave);
    try {
      let updatedHistory: VehicleHistoryEntry[] = [];
      let vehicleId = vehicleToSave.id;

      if (editingVehicle) {
        // Update existing vehicle
        const oldVehicle = vehicles.find(v => v.id === vehicleToSave.id);
        updatedHistory = [...(oldVehicle?.history || [])];

        if (oldVehicle?.status !== vehicleToSave.status || oldVehicle?.doca !== vehicleToSave.doca) {
          updatedHistory.push({
            timestamp: new Date(),
            status: vehicleToSave.status,
            doca: vehicleToSave.doca || undefined,
            details: `Status alterado para '${vehicleToSave.status}' na doca '${vehicleToSave.doca || 'N/A'}'`
          });
        }

        const { error } = await supabase.from('vehicles').update({
          license_plate: vehicleToSave.placa,
          type: vehicleToSave.tipo,
          status: vehicleToSave.status,
          entry_time: vehicleToSave.entryTime?.toISOString(),
          exit_time: vehicleToSave.exitTime?.toISOString(),
          dock_id: vehicleToSave.doca,
          cargo_weight: vehicleToSave.cargoWeight,
          driver_name: vehicleToSave.driverName,
          agendamento: vehicleToSave.agendamento.toISOString(),
          scheduled_exit_time: vehicleToSave.scheduledExitTime?.toISOString(),
          lacre: vehicleToSave.lacre,
          temperatura: vehicleToSave.temperatura,
          history: updatedHistory,
        }).eq('id', vehicleToSave.id);

        if (error) throw error;
        setPendingNotification({
          type: 'success',
          title: 'Veículo Atualizado',
          message: `Dados do veículo ${vehicleToSave.placa} foram atualizados com sucesso.`
        });
      } else {
        // Insert new vehicle
        vehicleId = crypto.randomUUID();
        updatedHistory = [{
          timestamp: new Date(),
          status: vehicleToSave.status,
          doca: vehicleToSave.doca || undefined,
          details: `Veículo adicionado ao sistema com status '${vehicleToSave.status}' na doca '${vehicleToSave.doca || 'N/A'}'`
        }];

        const { error } = await supabase.from('vehicles').insert({
          id: vehicleId,
          license_plate: vehicleToSave.placa,
          type: vehicleToSave.tipo,
          status: vehicleToSave.status,
          entry_time: vehicleToSave.entryTime?.toISOString(),
          exit_time: vehicleToSave.exitTime?.toISOString(),
          dock_id: vehicleToSave.doca,
          cargo_weight: vehicleToSave.cargoWeight,
          driver_name: vehicleToSave.driverName,
          agendamento: vehicleToSave.agendamento.toISOString(),
          scheduled_exit_time: vehicleToSave.scheduledExitTime?.toISOString(),
          lacre: vehicleToSave.lacre,
          temperatura: vehicleToSave.temperatura,
          history: updatedHistory,
        });

        if (error) throw error;
        setPendingNotification({
          type: 'success',
          title: 'Veículo Adicionado',
          message: `Veículo ${vehicleToSave.placa} foi adicionado ao sistema.`
        });
      }

      // Handle documents separately
      const newVehicleDocs = vehicleToSave.documents || [];
      // Delete existing documents for this recordId first
      const { error: deleteDocsError } = await supabase.from('documents').delete().eq('record_id', vehicleId).eq('record_type', 'vehicle');
      if (deleteDocsError) throw deleteDocsError;

      // Insert new/updated documents
      if (newVehicleDocs.length > 0) {
        const docsToInsert = newVehicleDocs.map(doc => ({
          id: doc.id,
          record_id: vehicleId,
          record_type: 'vehicle',
          filename: doc.filename,
          file_type: doc.fileType,
          file_size: doc.fileSize,
          url: doc.url,
          upload_date: doc.uploadDate.toISOString(),
        }));
        const { error: insertDocsError } = await supabase.from('documents').insert(docsToInsert);
        if (insertDocsError) throw insertDocsError;
      }

      await fetchData(); // Re-fetch all data to update UI
      setEditingVehicle(null);
    } catch (error: any) {
      console.error("[Page] Erro ao salvar veículo:", error.message);
      setPendingNotification({
        type: 'error',
        title: 'Erro ao Salvar Veículo',
        message: `Falha ao salvar veículo: ${error.message}.`
      });
    }
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
  }

  const handleDeleteVehicle = async (vehicleId: string) => {
    console.log("[Page] handleDeleteVehicle - Tentando excluir veículo com ID:", vehicleId);
    const vehicleToDelete = vehicles.find(v => v.id === vehicleId);
    if (!vehicleToDelete) return;

    if (confirm(`Tem certeza que deseja excluir o veículo ${vehicleToDelete.placa}? Todas as ocorrências e documentos relacionados também serão excluídos.`)) {
      try {
        // Delete related documents first
        const { error: docsError } = await supabase.from('documents').delete().eq('record_id', vehicleId);
        if (docsError) throw docsError;

        // Delete related occurrence items
        const relatedOccurrences = occurrences.filter(occ => occ.vehicleId === vehicleId);
        for (const occ of relatedOccurrences) {
          const { error: itemsError } = await supabase.from('occurrence_items').delete().eq('occurrence_id', occ.id);
          if (itemsError) throw itemsError;
          // Delete documents related to this occurrence
          const { error: occDocsError } = await supabase.from('documents').delete().eq('record_id', occ.id);
          if (occDocsError) throw occDocsError;
        }

        // Delete related occurrences
        const { error: occurrencesError } = await supabase.from('occurrences').delete().eq('vehicle_id', vehicleId);
        if (occurrencesError) throw occurrencesError;

        // Delete the vehicle
        const { error: vehicleError } = await supabase.from('vehicles').delete().eq('id', vehicleId);
        if (vehicleError) throw vehicleError;

        // Update dock status if this vehicle was scheduled or occupying a dock
        const dockToUpdate = docks.find(d => d.scheduledVehicleId === vehicleId);
        if (dockToUpdate) {
          const { error: dockUpdateError } = await supabase.from('docks').update({
            status: 'available',
            scheduled_vehicle_id: null,
            scheduled_time: null,
            estimated_completion: null,
          }).eq('id', dockToUpdate.id);
          if (dockUpdateError) throw dockUpdateError;
        }

        await fetchData(); // Re-fetch all data to update UI
        setPendingNotification({
          type: 'info',
          title: 'Veículo Removido',
          message: `Veículo ${vehicleToDelete.placa} e dados relacionados foram removidos.`
        });
      } catch (error: any) {
        console.error("[Page] Erro ao excluir veículo:", error.message);
        setPendingNotification({
          type: 'error',
          title: 'Erro ao Excluir Veículo',
          message: `Falha ao excluir veículo: ${error.message}.`
        });
      }
    } else {
      console.log("[Page] handleDeleteVehicle - Exclusão cancelada para veículo com ID:", vehicleId);
    }
  };

  const handleRegisterOccurrence = async (newOccurrenceData: Omit<Occurrence, 'id' | 'registroData'>) => {
    console.log("[Page] handleRegisterOccurrence - Nova ocorrência a ser registrada:", newOccurrenceData);
    try {
      const occurrenceId = crypto.randomUUID();
      const { data: occurrenceResult, error: occurrenceError } = await supabase.from('occurrences').insert({
        id: occurrenceId,
        vehicle_id: newOccurrenceData.vehicleId,
        type: newOccurrenceData.tipoOcorrencia,
        description: newOccurrenceData.description,
        date: new Date().toISOString(),
        weight_impact: newOccurrenceData.weightImpact,
        dock_id: newOccurrenceData.dockId,
        peso_total_geral: newOccurrenceData.pesoTotalGeral,
      }).select();

      if (occurrenceError) throw occurrenceError;
      const insertedOccurrence = occurrenceResult[0];

      // Insert occurrence items
      const itemsToInsert = newOccurrenceData.items.map(item => ({
        occurrence_id: insertedOccurrence.id,
        codigo: item.codigo,
        descricao: item.descricao,
        sif: item.sif,
        validade_etiqueta: item.validadeEtiqueta?.toISOString(),
        quantidade: item.quantidade,
        peso_por_item: item.pesoPorItem,
        tipo_peso: item.tipoPeso,
        peso_total_item: item.pesoTotalItem,
      }));
      const { error: itemsError } = await supabase.from('occurrence_items').insert(itemsToInsert);
      if (itemsError) throw itemsError;

      // Update vehicle history
      const vehicleToUpdate = vehicles.find(v => v.id === newOccurrenceData.vehicleId);
      if (vehicleToUpdate) {
        const updatedHistory = [...(vehicleToUpdate.history || []), {
          timestamp: new Date(),
          status: vehicleToUpdate.status,
          doca: vehicleToUpdate.doca,
          details: `Ocorrência '${newOccurrenceData.tipoOcorrencia}' registrada.`,
          occurrenceId: insertedOccurrence.id
        }];
        const { error: vehicleUpdateError } = await supabase.from('vehicles').update({
          history: updatedHistory,
        }).eq('id', newOccurrenceData.vehicleId);
        if (vehicleUpdateError) throw vehicleUpdateError;
      }

      // Handle documents
      const newOccurrenceDocs = newOccurrenceData.documents || [];
      if (newOccurrenceDocs.length > 0) {
        const docsToInsert = newOccurrenceDocs.map(doc => ({
          id: doc.id,
          record_id: insertedOccurrence.id,
          record_type: 'occurrence',
          filename: doc.filename,
          file_type: doc.fileType,
          file_size: doc.fileSize,
          url: doc.url,
          upload_date: doc.uploadDate.toISOString(),
        }));
        const { error: insertDocsError } = await supabase.from('documents').insert(docsToInsert);
        if (insertDocsError) throw insertDocsError;
      }

      await fetchData(); // Re-fetch all data to update UI
      setPendingNotification({
        type: 'warning',
        title: 'Nova Ocorrência Registrada',
        message: `Ocorrência do tipo "${newOccurrenceData.tipoOcorrencia}" foi registrada para o veículo.`
      });
    } catch (error: any) {
      console.error("[Page] Erro ao registrar ocorrência:", error.message);
      setPendingNotification({
        type: 'error',
        title: 'Erro ao Registrar Ocorrência',
        message: `Falha ao registrar ocorrência: ${error.message}.`
      });
    }
  };

  const handleOpenVehicleSelectionForOccurrence = () => {
    setIsVehicleSelectionModalOpen(true);
  };

  const handleVehicleSelectedForOccurrence = (vehicle: Vehicle) => {
    setSelectedVehicleForOccurrence(vehicle);
    setIsVehicleSelectionModalOpen(false);
  };

  const handleCardClick = (cardTitle: string, cardType: 'receipt' | 'status') => {
    let filtered: Vehicle[] = [];
    let modalTitle = `Veículos - ${cardTitle}`;

    if (cardType === 'receipt') {
      switch (cardTitle) {
        case "Veículos em Descarga (Recebimento)":
          filtered = vehicles.filter(v => v.status === 'Em-Descarga');
          break;
        case "Congelado":
          filtered = vehicles.filter(v => v.tipo === 'Congelado');
          break;
        case "Resfriado":
          filtered = vehicles.filter(v => v.tipo === 'Resfriado');
          break;
        case "Mista":
          filtered = vehicles.filter(v => v.tipo === 'Mista');
          break;
        default:
          break;
      }
    } else if (cardType === 'status') {
      switch (cardTitle) {
        case "Em-Descarga":
          filtered = vehicles.filter(v => v.status === 'Em-Descarga');
          break;
        case "Pátio":
          filtered = vehicles.filter(v => v.status === 'Pátio');
          break;
        case "Finalizado":
          filtered = vehicles.filter(v => v.status === 'Finalizado');
          break;
        case "Ocorrência":
          const vehiclesWithOccurrences = new Set(occurrences.map(occ => occ.vehicleId));
          filtered = vehicles.filter(v => vehiclesWithOccurrences.has(v.id));
          modalTitle = "Veículos com Ocorrências";
          break;
        default:
          break;
      }
    }

    if (filtered.length === 1) {
      setSelectedVehicleForDetails(filtered[0]);
      setIsViewVehicleDetailsModalOpen(true);
    } else {
      setVehiclesForModal(filtered);
      setVehicleListModalTitle(modalTitle);
      setIsVehicleListModalOpen(true);
    }
  }

  const handleViewVehicleDetailsFromList = (vehicle: Vehicle) => {
    setSelectedVehicleForDetails(vehicle);
    setIsViewVehicleDetailsModalOpen(true);
    setIsVehicleListModalOpen(false);
  };

  const handleViewVehicleHistory = (vehicle: Vehicle) => {
    setSelectedVehicleForHistory(vehicle);
    setIsVehicleHistoryModalOpen(true);
  };

  const handleViewOccurrenceFromVehicleDetails = (occurrence: Occurrence) => {
    // This function would typically open a ViewOccurrenceModal
    // For now, we'll just log it or set a state to open the modal
    console.log("Visualizando ocorrência:", occurrence);
    // Example: setSelectedOccurrence(occurrence); setIsViewOccurrenceModalOpen(true);
  };

  const handleDocumentsChange = async (newDocs: Document[]) => {
    console.log("[Page] handleDocumentsChange - Documentos recebidos do componente filho:", newDocs);
    // This function is called by DocumentUpload. It means documents were selected/removed in the UI.
    // The actual saving to DB happens in handleSaveVehicle or handleRegisterOccurrence.
    // Here, we just update the local state for the form.
    // The parent component (VehicleForm or OccurrenceModal) will pass the full list of documents to handleSaveVehicle/handleRegisterOccurrence.
    // So, this function might not need to directly interact with `allDocuments` state here,
    // but rather ensure the `initialDocuments` prop is correctly managed by the parent form.
    // For now, we'll keep it updating `allDocuments` for simplicity, assuming it's the source of truth.
    setAllDocuments(prevAllDocs => {
      const filteredPrevDocs = prevAllDocs.filter(prevDoc =>
        !newDocs.some(newDoc => newDoc.id === prevDoc.id)
      );
      const finalDocs = [...filteredPrevDocs, ...newDocs];
      return finalDocs;
    });
  };

  const handleSendVehicleFromKPI = async (vehicleId: string) => {
    console.log(`[Page] handleSendVehicleFromKPI - Tentando 'mandar' veículo com ID: ${vehicleId}`);
    try {
      const vehicleToUpdate = vehicles.find(v => v.id === vehicleId);
      if (!vehicleToUpdate) {
        setPendingNotification({ type: 'error', title: 'Erro', message: 'Veículo não encontrado.' });
        return;
      }

      let estimatedTime = 'N/A';
      switch (vehicleToUpdate.tipo) {
        case 'Seca': estimatedTime = '1h 0min'; break;
        case 'Resfriado': estimatedTime = '1h 30min'; break;
        case 'Congelado': estimatedTime = '2h 0min'; break;
        case 'Mista': estimatedTime = '2h 30min'; break;
        default: estimatedTime = 'Tempo Indefinido';
      }

      const updatedHistory = [...(vehicleToUpdate.history || []), {
        timestamp: new Date(),
        status: 'Finalizado',
        doca: vehicleToUpdate.doca,
        details: `Veículo finalizado. Tempo estimado de descarga: ${estimatedTime}.`
      }];

      const { error } = await supabase.from('vehicles').update({
        status: 'Finalizado',
        exit_time: new Date().toISOString(),
        history: updatedHistory,
      }).eq('id', vehicleId);

      if (error) throw error;

      setLastUnloadEstimate(estimatedTime);
      setPendingNotification({
        type: 'success',
        title: 'Veículo Finalizado',
        message: `Veículo ${vehicleToUpdate.placa} foi finalizado. Tempo estimado de descarga: ${estimatedTime}.`
      
    });
      await fetchData(); // Re-fetch data to update UI
    } catch (error: any) {
      console.error("[Page] Erro ao finalizar veículo:", error.message);
      setPendingNotification({
        type: 'error',
        title: 'Erro ao Finalizar Veículo',
        message: `Falha ao finalizar veículo: ${error.message}.`
      });
    }
  };

  const handleScheduleDock = async (dockId: string, vehicleId: string, scheduledTime: Date, estimatedCompletion: Date) => {
    try {
      const dockName = docks.find(d => d.id === dockId)?.name || 'N/A';
      const vehiclePlaca = vehicles.find(v => v.id === vehicleId)?.placa || 'N/A';

      // Update dock status
      const { error: dockError } = await supabase.from('docks').update({
        status: 'scheduled',
        scheduled_vehicle_id: vehicleId,
        scheduled_time: scheduledTime.toISOString(),
        estimated_completion: estimatedCompletion.toISOString(),
      }).eq('id', dockId);
      if (dockError) throw dockError;

      // Update vehicle status and history
      const vehicleToUpdate = vehicles.find(v => v.id === vehicleId);
      if (vehicleToUpdate) {
        const updatedHistory = [...(vehicleToUpdate.history || []), {
          timestamp: new Date(),
          status: 'Em-Descarga',
          doca: dockName,
          details: `Agendado para a doca ${dockName} para ${format(scheduledTime, "dd/MM/yyyy HH:mm")}. Previsão de término: ${format(estimatedCompletion, "dd/MM/yyyy HH:mm")}.`
        }];
        const { error: vehicleError } = await supabase.from('vehicles').update({
          status: 'Em-Descarga',
          dock_id: dockName,
          history: updatedHistory,
        }).eq('id', vehicleId);
        if (vehicleError) throw vehicleError;
      }

      await fetchData(); // Re-fetch data to update UI
      setPendingNotification({
        type: 'success',
        title: 'Doca Agendada',
        message: `Doca ${dockName} agendada para o veículo ${vehiclePlaca}.`
      });
    } catch (error: any) {
      console.error("[Page] Erro ao agendar doca:", error.message);
      setPendingNotification({
        type: 'error',
        title: 'Erro ao Agendar Doca',
        message: `Falha ao agendar doca: ${error.message}.`
      });
    }
  };

  const handleReleaseDock = async (dockId: string) => {
    try {
      const releasedDock = docks.find(d => d.id === dockId);
      if (!releasedDock) return;

      // Update dock status
      const { error: dockError } = await supabase.from('docks').update({
        status: 'available',
        scheduled_vehicle_id: null,
        scheduled_time: null,
        estimated_completion: null,
      }).eq('id', dockId);
      if (dockError) throw dockError;

      if (releasedDock.scheduledVehicleId) {
        const releasedVehicleId = releasedDock.scheduledVehicleId;
        const vehicleToUpdate = vehicles.find(v => v.id === releasedVehicleId);
        if (vehicleToUpdate) {
          const updatedHistory = [...(vehicleToUpdate.history || []), {
            timestamp: new Date(),
            status: 'Finalizado',
            doca: releasedDock.name,
            details: `Liberado da doca ${releasedDock.name}. Status alterado para 'Finalizado'.`
          }];
          const { error: vehicleError } = await supabase.from('vehicles').update({
            status: 'Finalizado',
            dock_id: null, // Clear dock assignment
            exit_time: new Date().toISOString(), // Set exit time
            history: updatedHistory,
          }).eq('id', releasedVehicleId);
          if (vehicleError) throw vehicleError;
        }
        setPendingNotification({
          type: 'info',
          title: 'Doca Liberada',
          message: `Doca ${releasedDock.name} liberada. Veículo ${vehicleToUpdate?.placa} finalizado.`
        });
      } else {
        setPendingNotification({
          type: 'info',
          title: 'Doca Liberada',
          message: `Doca ${releasedDock.name} liberada.`
        });
      }
      await fetchData(); // Re-fetch data to update UI
    } catch (error: any) {
      console.error("[Page] Erro ao liberar doca:", error.message);
      setPendingNotification({
        type: 'error',
        title: 'Erro ao Liberar Doca',
        message: `Falha ao liberar doca: ${error.message}.`
      });
    }
  };

  // Adiciona uma tela de carregamento enquanto a autenticação é verificada
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="flex flex-col items-center space-y-4">
          <TruckLoadingIcon className="h-16 w-16 animate-bounce text-blue-600 dark:text-blue-400" />
          <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">Carregando sistema...</p>
        </div>
      </div>
    )
  }

  // Se não estiver autenticado e não estiver carregando, mostra o formulário de login
  if (!isAuthenticated) {
    return <LoginForm />
  }

  // Se estiver autenticado, mostra o conteúdo principal
  return (
    <div className="min-h-screen bg-background">
      <Header onTabChange={setActiveTab} />

      <main className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <IntroductionModal
          isOpen={showIntroductionModal}
          onClose={() => setShowIntroductionModal(false)}
        />

        <div className="mb-8 p-6 bg-gradient-to-r from-primary to-blue-800 dark:from-blue-900 dark:to-blue-950 text-white rounded-lg shadow-lg">
          <h1 className="text-4xl font-extrabold mb-2">Sistema de Gestão de Veículos</h1>
          <p className="text-lg">Monitore e gerencie o recebimento e expedição de veículos com relatórios rápidos e registro de ocorrências.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsContent value="overview" className="space-y-8">
            <DashboardCards
              receiptCards={receiptCards}
              statusCards={statusCards}
              onCardClick={handleCardClick}
            />
          </TabsContent>

          <TabsContent value="kpis">
            <KPIDashboard
              vehicles={vehicles}
              occurrences={occurrences}
              finishedVehiclesTrendData={finishedVehiclesTrendData}
              onSendVehicle={handleSendVehicleFromKPI}
              lastUnloadEstimate={lastUnloadEstimate}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDashboard
              vehicleTypeData={vehicleTypeData}
              vehicleStatusData={vehicleStatusData}
              occurrenceTypeData={occurrenceTypeData}
              monthlyThroughputData={monthlyVehicleThroughputData}
            />
          </TabsContent>

          <TabsContent value="operations" className="space-y-8">
            <VehicleForm
              onSaveVehicle={handleSaveVehicle}
              onRegisterOccurrence={handleRegisterOccurrence}
              vehicles={vehicles}
              initialVehicle={editingVehicle}
              onCancelEdit={() => setEditingVehicle(null)}
              initialDocuments={editingVehicle ? allDocuments.filter(doc => doc.recordId === editingVehicle.id && doc.recordType === 'vehicle') : []}
              onDocumentsChange={handleDocumentsChange}
              onOpenVehicleSelectionForOccurrence={handleOpenVehicleSelectionForOccurrence}
            />
          </TabsContent>

          <TabsContent value="vehicles">
            <VehicleTable
              vehicles={vehicles}
              occurrences={occurrences}
              onEditVehicle={handleEditVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              allDocuments={allDocuments}
              onViewVehicleHistory={handleViewVehicleHistory}
            />
          </TabsContent>

          <TabsContent value="docks">
            <DockSchedule
              docks={docks}
              vehicles={vehicles}
              onScheduleDock={handleScheduleDock}
              onReleaseDock={handleReleaseDock}
            />
          </TabsContent>

          <TabsContent value="advanced-reports">
            <AdvancedReportsDashboard
              vehicles={vehicles}
              occurrences={occurrences}
              docks={docks}
            />
          </TabsContent>

          {user?.role === 'admin' && (
            <TabsContent value="user-management">
              <UserManagementDashboard />
            </TabsContent>
          )}
        </Tabs>

        <VehicleListModal
          isOpen={isVehicleListModalOpen}
          onClose={() => setIsVehicleListModalOpen(false)}
          title={vehicleListModalTitle}
          vehicles={vehiclesForModal}
          onViewVehicleDetails={handleViewVehicleDetailsFromList}
        />

        {selectedVehicleForDetails && (
          <ViewVehicleModal
            isOpen={isViewVehicleDetailsModalOpen}
            onClose={() => setIsViewVehicleDetailsModalOpen(false)}
            vehicle={selectedVehicleForDetails}
            allDocuments={allDocuments}
            occurrences={occurrences}
            onViewOccurrence={handleViewOccurrenceFromVehicleDetails}
            onViewVehicleHistory={handleViewVehicleHistory}
          />
        )}

        {selectedVehicleForHistory && (
          <VehicleHistoryModal
            isOpen={isVehicleHistoryModalOpen}
            onClose={() => setIsVehicleHistoryModalOpen(false)}
            vehicle={selectedVehicleForHistory}
            occurrences={occurrences}
            onViewOccurrence={handleViewOccurrenceFromVehicleDetails}
          />
        )}

        <VehicleSelectionModal
          isOpen={isVehicleSelectionModalOpen}
          onClose={() => setIsVehicleSelectionModalOpen(false)}
          vehicles={vehicles}
          onSelectVehicle={handleVehicleSelectedForOccurrence}
        />

        {selectedVehicleForOccurrence && (
          <OccurrenceModal
            isOpen={true}
            onClose={() => setSelectedVehicleForOccurrence(null)}
            onSave={handleRegisterOccurrence}
            vehicleId={selectedVehicleForOccurrence.id}
            onDocumentsChange={handleDocumentsChange}
          />
        )}
      </main>
    </div>
  )
}
