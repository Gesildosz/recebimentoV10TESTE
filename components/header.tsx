"use client"

import { Button } from "@/components/ui/button"
import { useAuth } from '@/contexts/auth-context'
import { useTheme } from '@/contexts/theme-context'
import { useNotifications } from '@/contexts/notification-context'
import { LogOut, Sun, Moon, Bell, User, Settings, LayoutDashboard, BarChart2, PieChart, ClipboardList, Car, Warehouse, FileSpreadsheet } from 'lucide-react'
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { NotificationPanel } from './notification-panel'
import { useState } from 'react'

interface HeaderProps {
  onTabChange: (tab: string) => void; // Nova prop para mudar a aba
}

export function Header({ onTabChange }: HeaderProps) {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { unreadCount } = useNotifications()
  const [showNotifications, setShowNotifications] = useState(false)

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador'
      case 'supervisor': return 'Supervisor'
      case 'operator': return 'Operador'
      default: return role
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'supervisor': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'operator': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-xl font-bold text-foreground">Gestão de Veículos</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Dropdown para navegação entre abas */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  title="Navegação"
                >
                  <Settings className="h-4 w-4 text-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onTabChange('overview')} className="cursor-pointer">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Visão Geral
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onTabChange('kpis')} className="cursor-pointer">
                  <BarChart2 className="mr-2 h-4 w-4" />
                  KPIs
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onTabChange('analytics')} className="cursor-pointer">
                  <PieChart className="mr-2 h-4 w-4" />
                  Analytics
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onTabChange('operations')} className="cursor-pointer">
                  <ClipboardList className="mr-2 h-4 w-4" />
                  Operações
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onTabChange('vehicles')} className="cursor-pointer">
                  <Car className="mr-2 h-4 w-4" />
                  Veículos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onTabChange('docks')} className="cursor-pointer">
                  <Warehouse className="mr-2 h-4 w-4" />
                  Docas
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro'}
            >
              {theme === 'light' ? <Moon className="h-4 w-4 text-foreground" /> : <Sun className="h-4 w-4 text-foreground" />}
            </Button>

            <div className="relative">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notificações"
              >
                <Bell className="h-4 w-4 text-foreground" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                )}
              </Button>
              {showNotifications && (
                <NotificationPanel onClose={() => setShowNotifications(false)} />
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center space-x-2">
                  <User className="h-4 w-4 text-foreground" />
                  <span className="hidden md:block">{user?.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                  <Badge className={`mt-1 ${getRoleBadgeColor(user?.role || '')}`}>
                    {getRoleLabel(user?.role || '')}
                  </Badge>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
