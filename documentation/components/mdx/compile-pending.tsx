import { Callout } from 'fumadocs-ui/components/callout';

export function CompilePending() {
  return (
    <div data-compile-pending>
      <Callout type="warn">
        <strong>Compilação pendente.</strong> O plugin não compila ADVPL/TLPP. Depois de qualquer
        mudança, compile e valide no TDS ou na extensão TOTVS do VS Code.
      </Callout>
    </div>
  );
}
