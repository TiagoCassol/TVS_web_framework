import { ref } from 'vue'
import { somarMinutos } from '@/domain/datas'
import type { Quadra } from '@/domain/quadra'
import { validarIntervalo, type HorarioDisponivel, type Reserva } from '@/domain/reserva'
import { useGateways } from './injecao'
import { useAsync } from './useAsync'

export interface AgendaQuadra {
  quadra: Quadra
  horarios: HorarioDisponivel[]
}

/**
 * Caso de uso da área pública: o próprio cliente consulta a agenda e reserva.
 * É preciso ter feito login com o CPF para reservar.
 */
export function useReservaPublica() {
  const gateways = useGateways()
  const { carregando, erro, executar } = useAsync()
  const agenda = ref<AgendaQuadra[]>([])

  async function carregarAgenda(data: string) {
    const resultado = await executar(async () => {
      const quadras = (await gateways.quadras.listar()).filter((q) => q.ativa)
      const agora = new Date()
      return Promise.all(
        quadras.map(async (quadra) => {
          const horarios = await gateways.reservas.disponibilidade(quadra.id, data)
          // Horário que já começou não pode ser reservado, mesmo que a API o devolva livre.
          return {
            quadra,
            horarios: horarios.map((h) => ({ ...h, disponivel: h.disponivel && h.inicio > agora })),
          }
        }),
      )
    })
    agenda.value = resultado ?? []
  }

  /** Cria a reserva para o cliente que fez login. */
  async function reservar(
    clienteId: number,
    quadraId: number,
    inicio: Date,
    duracaoMinutos: number,
  ): Promise<Reserva | undefined> {
    const intervalo = { inicio, fim: somarMinutos(inicio, duracaoMinutos) }
    const invalido = validarIntervalo(intervalo)
    if (invalido) {
      erro.value = invalido
      return undefined
    }
    return executar(() =>
      gateways.reservas.criar({ clienteId, quadraId, tipoCliente: 'Padrao', ...intervalo }),
    )
  }

  return { agenda, carregando, erro, carregarAgenda, reservar }
}
