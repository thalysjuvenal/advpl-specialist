'use client';

import { useEffect, useRef, useState } from 'react';

type Estado = 'ocioso' | 'copiado' | 'falhou';

const ROTULOS: Record<Estado, string> = {
  ocioso: 'Copiar',
  copiado: 'Copiado',
  falhou: 'Selecione e copie',
};

export function CopyButton({ text, label, inline = false }: { text: string; label: string; inline?: boolean }) {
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
    <>
      <button type="button" className={inline ? 'home-copy home-copy--inline' : 'home-copy'} aria-label={label} onClick={copiar}>
        {ROTULOS[estado]}
      </button>
      <span role="status" className="sr-only">
        {estado === 'ocioso' ? '' : ROTULOS[estado]}
      </span>
    </>
  );
}
