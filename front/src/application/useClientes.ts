import { ref } from 'vue'
import {
  normalizarNovoCliente,
  validarNovoCliente,
  type Cliente,
  type NovoCliente,
} from '@/domain/cliente'
import { useGateways } from './injecao'
import { useAsync } from './useAsync'

export function useClientes() {
  const { clientes: gateway } = useGateways()
  const { carregando, erro, executar } = useAsync()
  const clientes = ref<Cliente[]>([])

  async function carregar() {
    clientes.value = (await executar(() => gateway.listar())) ?? []
  }

  function substituir(cliente: Cliente) {
    const i = clientes.value.findIndex((c) => c.id === cliente.id)
    if (i >= 0) clientes.value[i] = cliente
  }

  function validar(dados: NovoCliente): boolean {
    const erros = validarNovoCliente(dados)
    if (erros.length) erro.value = erros.join(' ')
    return !erros.length
  }

  async function criar(dados: NovoCliente): Promise<boolean> {
    if (!validar(dados)) return false
    const criado = await executar(() => gateway.criar(normalizarNovoCliente(dados)))
    if (criado) clientes.value.push(criado)
    return !!criado
  }

  async function atualizar(id: number, dados: NovoCliente, ativo: boolean): Promise<boolean> {
    if (!validar(dados)) return false
    const atualizado = await executar(() =>
      gateway.atualizar(id, { ...normalizarNovoCliente(dados), ativo }),
    )
    if (atualizado) substituir(atualizado)
    return !!atualizado
  }

  async function desativar(cliente: Cliente): Promise<boolean> {
    const ok = await executar(async () => {
      await gateway.desativar(cliente.id)
      return true
    })
    if (ok) substituir({ ...cliente, ativo: false })
    return !!ok
  }

  const reativar = (cliente: Cliente) => atualizar(cliente.id, cliente, true)

  return { clientes, carregando, erro, carregar, criar, atualizar, desativar, reativar }
}
