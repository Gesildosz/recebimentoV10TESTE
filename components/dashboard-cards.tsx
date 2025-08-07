'use client' // Este componente agora é um Client Component

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { TypeIcon as type, type LucideIcon } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'

interface CardData {
  title: string
  value: number
  variant: 'primary' | 'success' | 'warning' | 'info'
  icon: LucideIcon
  animationClass?: string
}

interface DashboardCardsProps {
  receiptCards: CardData[]
  statusCards: CardData[]
  onCardClick: (cardTitle: string, cardType: 'receipt' | 'status') => void
}

// Componente auxiliar para animação de contagem de números
function AnimatedNumber({ value }: { value: number }) {
  const [currentValue, setCurrentValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start: DOMHighResTimeStamp | null = null;
          const duration = 1000; // 1 segundo de duração da animação

          const animate = (timestamp: DOMHighResTimeStamp) => {
            if (!start) start = timestamp;
            const progress = (timestamp - start) / duration;
            const animatedValue = Math.min(progress, 1) * value;
            setCurrentValue(Math.floor(animatedValue));

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              setCurrentValue(value); // Garante que o valor final seja exato
            }
          };

          requestAnimationFrame(animate);
          observer.disconnect(); // Desconecta após a animação iniciar
        }
      },
      { threshold: 0.5 } // Inicia a animação quando 50% do elemento estiver visível
    );

    observer.observe(ref.current);

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [value]);

  return <div ref={ref} className="tabular-nums">{currentValue}</div>;
}

export function DashboardCards({ receiptCards, statusCards, onCardClick }: DashboardCardsProps) {

  const getCardClasses = (variant: CardData['variant']) => {
    switch (variant) {
      case 'primary': return 'bg-gradient-to-br from-blue-600 to-blue-800';
      case 'success': return 'bg-gradient-to-br from-green-600 to-green-800';
      case 'warning': return 'bg-gradient-to-br from-orange-600 to-orange-800';
      case 'info': return 'bg-gradient-to-br from-purple-600 to-purple-800';
      default: return 'bg-gradient-to-br from-gray-600 to-gray-800';
    }
  };

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-3xl font-extrabold mb-6 text-foreground">Visão do Recebimento CD</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {receiptCards.map((card, index) => (
            <Card
              key={index}
              className={cn(
                "flex flex-col justify-between p-6 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl cursor-pointer", // Animação de hover está aqui
                getCardClasses(card.variant),
                "text-white",
                "opacity-0 animate-fade-in-up" // Classes para animação de entrada
              )}
              style={{ animationDelay: `${index * 0.1}s` }} // Atraso escalonado
              onClick={() => onCardClick(card.title, 'receipt')}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-3 flex-wrap">
                  {card.icon && (
                    <div className="p-2 rounded-full bg-white/20 flex items-center justify-center">
                      <card.icon className="h-6 w-6" />
                    </div>
                  )}
                  {card.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-5xl font-extrabold mt-2">
                  <AnimatedNumber value={card.value} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-extrabold mb-6 text-foreground">Status dos Veículos</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {statusCards.map((card, index) => (
            <Card
              key={index}
              className={cn(
                "flex flex-col justify-between p-6 rounded-2xl shadow-xl transition-all duration-300 hover:scale-[1.03] hover:shadow-2xl cursor-pointer", // Animação de hover está aqui
                getCardClasses(card.variant),
                "text-white",
                "opacity-0 animate-fade-in-up" // Classes para animação de entrada
              )}
              style={{ animationDelay: `${(receiptCards.length + index) * 0.1}s` }} // Atraso escalonado
              onClick={() => onCardClick(card.title, 'status')}
            >
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-3 flex-wrap">
                  {card.icon && (
                    <div className="p-2 rounded-full bg-white/20 flex items-center justify-center">
                      <card.icon className="h-6 w-6" />
                    </div>
                  )}
                  {card.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-5xl font-extrabold mt-2">
                  <AnimatedNumber value={card.value} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
