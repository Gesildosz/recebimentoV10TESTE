"use client"

import Image from 'next/image'
import React, { useEffect, useState } from 'react'

interface TruckAnimationProps {
  onAnimationEnd: () => void;
}

export function TruckAnimation({ onAnimationEnd }: TruckAnimationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onAnimationEnd(); // Notifica o componente pai que a animação terminou
    }, 3000); // Duração da animação

    return () => clearTimeout(timer);
  }, [onAnimationEnd]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden pointer-events-none">
      <Image
        src="/images/truck.png"
        alt="Caminhão passando"
        width={200} // Ajuste o tamanho conforme necessário
        height={100} // Ajuste o tamanho conforme necessário
        className="animate-truck-pass"
        priority // Carrega a imagem com alta prioridade
      />
    </div>
  )
}
