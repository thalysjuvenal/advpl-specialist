/** Monta a faixa de regras de lint (ADV001–ADVnnn) a partir da quantidade de regras. */
export function lintRange(n: number): string {
  if (!Number.isInteger(n) || n < 1) {
    throw new Error(`lintRange: esperado inteiro >= 1, recebido ${n}`);
  }
  return `ADV001–ADV${String(n).padStart(3, '0')}`;
}
