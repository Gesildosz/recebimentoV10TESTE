"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useAuth } from '@/contexts/auth-context'
import { useNotifications } from '@/contexts/notification-context'
import { UserIcon, Mail, Lock, Briefcase, Plus, Edit, Trash2, Search } from 'lucide-react'
import { User } from '@/types/auth'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

export function UserManagementDashboard() {
  const { allUsers, addUser, updateUser, deleteUser, user: currentUser } = useAuth()
  const { addNotification } = useNotifications()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [userName, setUserName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [userPassword, setUserPassword] = useState('')
  const [userRole, setUserRole] = useState<User['role']>('operator')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')

  const roles: User['role'][] = ['admin', 'supervisor', 'operator']

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user)
      setUserName(user.name)
      setUserEmail(user.email)
      setUserRole(user.role)
      setUserPassword('') // Não preenche a senha para edição
      setConfirmPassword('')
    } else {
      setEditingUser(null)
      setUserName('')
      setUserEmail('')
      setUserPassword('')
      setConfirmPassword('')
      setUserRole('operator')
    }
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingUser(null)
    setUserName('')
    setUserEmail('')
    setUserPassword('')
    setConfirmPassword('')
    setUserRole('operator')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!userName || !userEmail || !userRole) {
      addNotification({ type: 'error', title: 'Erro de Validação', message: 'Por favor, preencha todos os campos obrigatórios.' })
      return
    }

    if (!editingUser && (!userPassword || userPassword !== confirmPassword)) {
      addNotification({ type: 'error', title: 'Erro de Senha', message: 'As senhas não coincidem ou estão vazias.' })
      return
    }

    if (editingUser) {
      // Edição de usuário
      const updatedUser: User = {
        ...editingUser,
        name: userName,
        email: userEmail,
        role: userRole,
      }
      // Apenas atualiza a senha se uma nova for fornecida
      if (userPassword) {
        updatedUser.password = userPassword
      }
      updateUser(updatedUser)
      addNotification({ type: 'success', title: 'Usuário Atualizado', message: `Usuário ${userName} atualizado com sucesso.` })
    } else {
      // Adição de novo usuário
      const newUser: User = {
        id: crypto.randomUUID(),
        name: userName,
        email: userEmail,
        password: userPassword,
        role: userRole,
        createdAt: new Date(),
      }
      addUser(newUser)
      addNotification({ type: 'success', title: 'Usuário Adicionado', message: `Usuário ${userName} adicionado com sucesso.` })
    }
    handleCloseModal()
  }

  const handleDelete = (userId: string, userName: string) => {
    if (currentUser?.id === userId) {
      addNotification({ type: 'error', title: 'Erro', message: 'Você não pode excluir seu próprio usuário.' })
      return
    }
    if (confirm(`Tem certeza que deseja excluir o usuário ${userName}?`)) {
      deleteUser(userId)
      addNotification({ type: 'info', title: 'Usuário Excluído', message: `Usuário ${userName} excluído com sucesso.` })
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador'
      case 'supervisor': return 'Supervisor'
      case 'operator': return 'Operador'
      default: return role
    }
  }

  const filteredUsers = React.useMemo(() => {
    let filtered = allUsers;

    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        user.email.toLowerCase().includes(lowerCaseSearchTerm) ||
        user.role.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }

    return filtered;
  }, [allUsers, searchTerm, filterRole]);

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold text-foreground">Gestão de Usuários</CardTitle>
        <Button onClick={() => handleOpenModal()} className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" /> Adicionar Usuário
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Pesquisar por nome, email ou perfil..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filtrar por Perfil" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Perfis</SelectItem>
              {roles.map(role => (
                <SelectItem key={role} value={role}>{getRoleLabel(role)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(searchTerm || filterRole !== 'all') && (
            <Button variant="outline" onClick={() => { setSearchTerm(''); setFilterRole('all'); }}>
              Limpar Filtros
            </Button>
          )}
        </div>

        <div className="w-full overflow-auto rounded-lg shadow-md border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50"><TableHead className="font-semibold text-foreground">Nome</TableHead><TableHead className="font-semibold text-foreground">Email</TableHead><TableHead className="font-semibold text-foreground">Perfil</TableHead><TableHead className="font-semibold text-foreground">Criado Em</TableHead><TableHead className="font-semibold text-foreground">Último Login</TableHead><TableHead className="text-right font-semibold text-foreground">Ações</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Nenhum usuário encontrado com os critérios de pesquisa/filtro.
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user, index) => (
                  <TableRow key={user.id} className={cn("transition-colors duration-200", index % 2 === 0 ? "bg-background" : "bg-card", "hover:bg-muted")}>
                    <TableCell className="text-foreground">{user.name}</TableCell><TableCell className="text-foreground">{user.email}</TableCell><TableCell className="text-foreground">{getRoleLabel(user.role)}</TableCell><TableCell className="text-foreground">{format(user.createdAt, "dd/MM/yyyy HH:mm")}</TableCell><TableCell className="text-foreground">{user.lastLogin ? format(user.lastLogin, "dd/MM/yyyy HH:mm") : 'Nunca'}</TableCell><TableCell className="text-right flex gap-2 justify-end">
  <Button variant="outline" size="sm" onClick={() => handleOpenModal(user)} className="text-accent hover:text-accent/90 border-accent hover:border-accent/90">
    <Edit className="h-4 w-4" />
  </Button>
  <Button variant="destructive" size="sm" onClick={() => handleDelete(user.id, user.name)} disabled={currentUser?.id === user.id}>
    <Trash2 className="h-4 w-4" />
  </Button>
</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px] bg-background text-foreground">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-foreground">{editingUser ? 'Editar Usuário' : 'Adicionar Novo Usuário'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Nome</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="name" value={userName} onChange={(e) => setUserName(e.target.value)} className="pl-10" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="email" type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} className="pl-10" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="text-foreground">Perfil</Label>
              <Select value={userRole} onValueChange={(value: User['role']) => setUserRole(value)}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Selecione o Perfil" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map(role => (
                    <SelectItem key={role} value={role}>{getRoleLabel(role)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Senha {editingUser && '(Deixe em branco para manter a atual)'}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input id="password" type="password" value={userPassword} onChange={(e) => setUserPassword(e.target.value)} className="pl-10" />
              </div>
            </div>
            {!editingUser && (
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-foreground">Confirmar Senha</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="pl-10" />
                </div>
              </div>
            )}
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={handleCloseModal}>Cancelar</Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90">{editingUser ? 'Salvar Alterações' : 'Adicionar Usuário'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
