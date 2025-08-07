"use client"

import { createContext, useContext, useState, ReactNode } from 'react'
import toast from 'react-hot-toast' // Mantido como default import

export interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  title: string
  message: string
  timestamp: Date
  read: boolean
}

interface NotificationContextType {
  notifications: Notification[]
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void
  markAsRead: (id: string) => void
  clearNotifications: () => void
  unreadCount: number
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([])

  // Log de depuração para verificar o objeto toast
  console.log("Debug: typeof toast =", typeof toast);
  console.log("Debug: toast object =", toast);

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: crypto.randomUUID(),
      timestamp: new Date(),
      read: false,
    }
    setNotifications(prev => [newNotification, ...prev])

    // Exibir toast com base no tipo de notificação
    // Adicionado verificação para garantir que o método existe antes de chamar
    if (typeof toast === 'function') { // Verifica se toast é uma função (o default export)
      switch (notification.type) {
        case 'success':
          if (typeof toast.success === 'function') toast.success(notification.message, { id: newNotification.id });
          break;
        case 'error':
          if (typeof toast.error === 'function') toast.error(notification.message, { id: newNotification.id });
          break;
        case 'warning':
          if (typeof toast.warning === 'function') toast.warning(notification.message, { id: newNotification.id });
          break;
        case 'info':
          if (typeof toast.info === 'function') toast.info(notification.message, { id: newNotification.id });
          break;
        default:
          toast(notification.message, { id: newNotification.id }); // Chama a função toast diretamente
      }
    } else {
      console.error("Erro: O objeto 'toast' não é uma função ou não possui os métodos esperados.");
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const clearNotifications = () => {
    setNotifications([])
  }

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      markAsRead,
      clearNotifications,
      unreadCount
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error('useNotifications deve ser usado dentro de um NotificationProvider')
  }
  return context
}
