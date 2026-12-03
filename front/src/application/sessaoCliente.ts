import { computed, readonly, ref } from 'vue'
import type { Cliente } from '@/domain/cliente'

/*
 * Login simples do cliente (somente para teste): identifica o cliente pelo CPF
 * e guarda o cadastro na aba do navegador. Não há senha nem token.
 */

const CHAVE = 'beach-tennis:cliente'

function ler(): Cliente | null {
  try {
    const salvo = sessionStorage.getItem(CHAVE)
    return salvo ? (JSON.parse(salvo) as Cliente) : null
  } catch {
    return null
  }
}

const cliente = ref<Cliente | null>(ler())

function definir(novo: Cliente | null) {
  cliente.value = novo
  try {
    if (novo) sessionStorage.setItem(CHAVE, JSON.stringify(novo))
    else sessionStorage.removeItem(CHAVE)
  } catch {
    // sem storage: dura até recarregar a página
  }
}

export function useSessaoCliente() {
  return {
    cliente: readonly(cliente),
    logado: computed(() => cliente.value !== null),
    entrar: (c: Cliente) => definir(c),
    sair: () => definir(null),
  }
}
