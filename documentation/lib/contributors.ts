export interface Contributor {
  name: string;
  handle: string;
  ref: string;
  refUrl: string;
  contribution: string;
}

// Contribuidores listados na home, com a referência (PR ou issue) e o que cada um trouxe.
export const contributors: readonly Contributor[] = [
  {
    name: 'Henrique Patriota',
    handle: 'suportem3',
    ref: '3 PRs (#12, #13, #16)',
    refUrl: 'https://github.com/thalysjuvenal/advpl-specialist/pulls?q=is%3Apr+author%3Asuportem3',
    contribution:
      'Referência do FWMSPrinter, pontos de entrada em rotinas MVC e a skill do Smart View com o /smartview.',
  },
  {
    name: 'edusfc15',
    handle: 'edusfc15',
    ref: 'issue #3',
    refUrl: 'https://github.com/thalysjuvenal/advpl-specialist/issues/3',
    contribution: 'Apontou que a geração de código criava um método inexistente no JsonObject.',
  },
  {
    name: 'wesleywwf',
    handle: 'wesleywwf',
    ref: 'issue #1',
    refUrl: 'https://github.com/thalysjuvenal/advpl-specialist/issues/1',
    contribution:
      'Chamou a atenção para o acesso direto aos dicionários SX; hoje o plugin usa as classes FWSX*Util.',
  },
  {
    name: 'JobwiseTec',
    handle: 'JobwiseTec',
    ref: 'issue #6',
    refUrl: 'https://github.com/thalysjuvenal/advpl-specialist/issues/6',
    contribution: 'Levantou as variáveis que não estão disponíveis em alguns pontos de entrada.',
  },
  {
    name: 'DONATTICONSULTORIA',
    handle: 'DONATTICONSULTORIA',
    ref: 'issue #9',
    refUrl: 'https://github.com/thalysjuvenal/advpl-specialist/issues/9',
    contribution: 'Sugeriu os cabeçalhos Protheus.doc no /explain.',
  },
  {
    name: 'genesius13',
    handle: 'genesius13',
    ref: 'PRs #4 e #5',
    refUrl: 'https://github.com/thalysjuvenal/advpl-specialist/pulls?q=is%3Apr+author%3Agenesius13',
    contribution: 'Propôs uma configuração para o VS Code e o Copilot.',
  },
];

// URL do avatar público do GitHub para um usuário.
export function avatarUrl(handle: string, size?: number): string {
  return `https://github.com/${handle}.png?size=${size ?? 96}`;
}
