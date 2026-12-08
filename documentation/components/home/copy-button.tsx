'use client';

import { useEffect, useRef, useState } from 'react';

type Estado = 'ocioso' | 'copiado' | 'falhou';

const ROTULOS: Record<Estado, string> = {
  ocioso: 'Copiar',
  copiado: 'Copiado',
  falhou: 'Selecione e copie',
};

export function CopyButton({ text }: { text: string }) {
  const [estado, setEstado] = useState<Estado>('ocioso');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copiar() {
    let proximo: Estado = 'falhou';
    try {
      await navigator.clipboard.writeText(text);
      proximo = 'copiado';
    } catch {
      proximo = 'falhou';
    }
    setEstado(proximo);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setEstado('ocioso'), 2000);
  }

  return (
    <button type="button" className="home-copy" onClick={copiar}>
      <span aria-live="polite">{ROTULOS[estado]}</span>
    </button>
  );
}
