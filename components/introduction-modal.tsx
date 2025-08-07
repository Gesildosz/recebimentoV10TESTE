"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface IntroductionModalProps {
  isOpen: boolean
  onClose: () => void
}

export function IntroductionModal({ isOpen, onClose }: IntroductionModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-6 rounded-lg shadow-xl">
        <DialogHeader className="text-center">
          <DialogTitle className="text-3xl font-bold text-primary mb-2">Bem-vindo ao Sistema de Gestão de Veículos!</DialogTitle>
          <DialogDescription className="text-lg text-muted-foreground">
            Sua plataforma completa para monitorar e gerenciar o recebimento e expedição de veículos.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-center text-foreground">
          <p className="mb-2">Aqui você terá acesso a:</p>
          <ul className="list-disc list-inside space-y-1 mx-auto max-w-fit text-left text-foreground">
            <li>Relatórios rápidos com a visão do CD e status dos veículos.</li>
            <li>Formulário intuitivo para atualização de dados de veículos.</li>
            <li>Sistema robusto para registro e visualização de ocorrências.</li>
          </ul>
          <p className="mt-4 font-semibold text-foreground">Vamos começar a otimizar sua operação!</p>
        </div>
        <DialogFooter className="flex justify-center pt-4">
          <Button onClick={onClose} className="px-8 py-3 text-lg bg-primary hover:bg-primary/90 shadow-md">
            Entrar no Sistema
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
