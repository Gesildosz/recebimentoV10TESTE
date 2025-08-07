export interface User {
  id: string
  name: string
  email: string
  password?: string // Adicionado para fins de demonstração
  role: 'admin' | 'supervisor' | 'operator'
  createdAt: Date
  lastLogin?: Date
}

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
  isLoading: boolean // Adicionado
  allUsers: User[] // NOVO: Lista de todos os usuários
  addUser: (user: User) => void // NOVO: Adicionar usuário
  updateUser: (user: User) => void // NOVO: Atualizar usuário
  deleteUser: (userId: string) => void // NOVO: Excluir usuário
}
