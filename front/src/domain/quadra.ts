export interface Quadra {
  id: number
  nome: string
  ativa: boolean
  /** Valor cobrado por hora de uso, em reais. */
  precoPorHora: number
}

export interface NovaQuadra {
  nome: string
  precoPorHora: number
}

export interface AtualizacaoQuadra {
  nome: string
  ativa: boolean
  precoPorHora: number
}

/** Retorna a mensagem de erro, ou null se o valor por hora for válido. */
export function validarPrecoPorHora(valor: number): string | null {
  if (!Number.isFinite(valor) || valor <= 0) return 'Informe um valor por hora maior que zero.'
  if (Math.round(valor * 100) !== valor * 100) return 'O valor por hora deve ter no máximo 2 casas decimais.'
  return null
}
