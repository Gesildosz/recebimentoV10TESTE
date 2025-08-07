"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User, AuthContextType } from '@/types/auth'

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  // NOVO: Estado para gerenciar todos os usuários
  const [allUsers, setAllUsers] = useState<User[]>([])

  useEffect(() => {
    console.log("[AuthContext] Verificando sessão e usuários no localStorage...");
    const savedUser = localStorage.getItem('user')
    const savedUsers = localStorage.getItem('allUsers')

    try {
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser)
        setUser(parsedUser)
        setIsAuthenticated(true)
        console.log("[AuthContext] Usuário encontrado no localStorage:", parsedUser.email);
      }

      if (savedUsers) {
        const parsedUsers = JSON.parse(savedUsers).map((u: any) => ({
          ...u,
          createdAt: new Date(u.createdAt),
          lastLogin: u.lastLogin ? new Date(u.lastLogin) : undefined,
        }));
        setAllUsers(parsedUsers);
        console.log("[AuthContext] Usuários encontrados no localStorage:", parsedUsers.length);
      } else {
        // Se não houver usuários salvos, inicializa com usuários mockados
        const initialMockUsers: User[] = [
          {
            id: '1',
            name: 'Admin Master',
            email: 'admin@example.com',
            password: 'admin',
            role: 'admin',
            createdAt: new Date(),
          },
          {
            id: '2',
            name: 'Supervisor Geral',
            email: 'supervisor@example.com',
            password: '123',
            role: 'supervisor',
            createdAt: new Date(),
          },
          {
            id: '3',
            name: 'Isac Operador',
            email: 'Isac@gmail.com',
            password: '3360',
            role: 'operator',
            createdAt: new Date(),
          },
        ];
        setAllUsers(initialMockUsers);
        localStorage.setItem('allUsers', JSON.stringify(initialMockUsers));
        console.log("[AuthContext] Usuários inicializados com dados mockados.");
      }
    } catch (e) {
      console.error("[AuthContext] Erro ao parsear dados do localStorage:", e);
      localStorage.removeItem('user');
      localStorage.removeItem('allUsers');
      setAllUsers([]); // Limpa usuários em caso de erro de parsing
    } finally {
      setIsLoading(false);
      console.log("[AuthContext] Carregamento inicial concluído.");
    }
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    console.log(`[AuthContext] Tentativa de login para o email: ${email}`);
    const foundUser = allUsers.find(u => u.email === email && u.password === password)
    
    if (foundUser) {
      const userWithLogin = { ...foundUser, lastLogin: new Date() }
      setUser(userWithLogin)
      setIsAuthenticated(true)
      localStorage.setItem('user', JSON.stringify(userWithLogin))
      
      // Atualiza o lastLogin no array allUsers também
      setAllUsers(prevUsers => {
        const updatedUsers = prevUsers.map(u => u.id === foundUser.id ? userWithLogin : u);
        localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
        return updatedUsers;
      });

      console.log(`[AuthContext] Login bem-sucedido para o usuário: ${email}`);
      return true
    }
    console.warn(`[AuthContext] Falha no login: Email ou senha incorretos para ${email}`);
    return false
  }

  const logout = () => {
    console.log("[AuthContext] Realizando logout...");
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('user')
    console.log("[AuthContext] Logout concluído.");
  }

  // NOVO: Funções CRUD para usuários
  const addUser = (newUser: User) => {
    setAllUsers(prevUsers => {
      const updatedUsers = [...prevUsers, newUser];
      localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
      return updatedUsers;
    });
    console.log("[AuthContext] Usuário adicionado:", newUser.email);
  };

  const updateUser = (updatedUser: User) => {
    setAllUsers(prevUsers => {
      const updatedUsers = prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u);
      localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
      return updatedUsers;
    });
    // Se o usuário logado for o que está sendo atualizado, atualiza o estado 'user'
    if (user && user.id === updatedUser.id) {
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
    console.log("[AuthContext] Usuário atualizado:", updatedUser.email);
  };

  const deleteUser = (userId: string) => {
    setAllUsers(prevUsers => {
      const updatedUsers = prevUsers.filter(u => u.id !== userId);
      localStorage.setItem('allUsers', JSON.stringify(updatedUsers));
      return updatedUsers;
    });
    console.log("[AuthContext] Usuário excluído:", userId);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, isLoading, allUsers, addUser, updateUser, deleteUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider')
  }
  return context
}
