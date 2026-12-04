import { ref } from 'vue'
import {
  validarPrecoPorHora,
  type AtualizacaoQuadra,
  type NovaQuadra,
  type Quadra,
} from '@/domain/quadra'
import { useGateways } from './injecao'
import { useAsync } from './useAsync'

export function useQuadras() {
  const { quadras: gateway } = useGateways()
  const { carregando, erro, executar } = useAsync()
  const quadras = ref<Quadra[]>([])

  async function carregar() {
    quadras.value = (await executar(() => gateway.listar())) ?? []
  }

  function substituir(quadra: Quadra) {
    const i = quadras.value.findIndex((q) => q.id === quadra.id)
    if (i >= 0) quadras.value[i] = quadra
  }

  function validar(dados: NovaQuadra): boolean {
    const problema = !dados.nome.trim()
      ? 'Nome da quadra é obrigatório.'
      : validarPrecoPorHora(dados.precoPorHora)
    if (problema) erro.value = problema
    return !problema
  }

  async function criar(dados: NovaQuadra): Promise<boolean> {
    if (!validar(dados)) return false
    const criada = await executar(() => gateway.criar(dados))
    if (criada) quadras.value.push(criada)
    return !!criada
  }

  async function atualizar(id: number, dados: AtualizacaoQuadra): Promise<boolean> {
    if (!validar(dados)) return false
    const atualizada = await executar(() => gateway.atualizar(id, { ...dados, nome: dados.nome.trim() }))
    if (atualizada) substituir(atualizada)
    return !!atualizada
  }

  async function desativar(quadra: Quadra): Promise<boolean> {
    const ok = await executar(async () => {
      await gateway.desativar(quadra.id)
      return true
    })
    if (ok) substituir({ ...quadra, ativa: false })
    return !!ok
  }

  const reativar = (quadra: Quadra) => atualizar(quadra.id, { ...quadra, ativa: true })

  return { quadras, carregando, erro, carregar, criar, atualizar, desativar, reativar }
}
