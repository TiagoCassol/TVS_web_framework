<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useQuadras } from '@/application/useQuadras'
import type { Quadra } from '@/domain/quadra'
import AlertaErro from '../../components/AlertaErro.vue'
import { formatarMoeda } from '../../formatadores'

const { quadras, carregando, erro, carregar, criar, atualizar, desativar, reativar } = useQuadras()
const PRECO_PADRAO = 100
const form = reactive({ nome: '', ativa: true, precoPorHora: PRECO_PADRAO })
// null = cadastrando uma nova quadra; número = editando a quadra com esse id.
const editandoId = ref<number | null>(null)

function limpar() {
  editandoId.value = null
  Object.assign(form, { nome: '', ativa: true, precoPorHora: PRECO_PADRAO })
  erro.value = null
}

function editar(q: Quadra) {
  editandoId.value = q.id
  Object.assign(form, { nome: q.nome, ativa: q.ativa, precoPorHora: q.precoPorHora })
  erro.value = null
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function salvar() {
  const ok =
    editandoId.value === null
      ? await criar({ nome: form.nome, precoPorHora: form.precoPorHora })
      : await atualizar(editandoId.value, { ...form })
  if (ok) limpar()
}

async function alternar(q: Quadra) {
  if (!q.ativa) return reativar(q)
  if (window.confirm(`Desativar "${q.nome}"? Ela some da agenda, mas o histórico de reservas é mantido.`))
    await desativar(q)
}

onMounted(carregar)
</script>

<template>
  <h1>Quadras</h1>

  <form class="cartao" @submit.prevent="salvar">
    <h2 class="form-titulo">{{ editandoId === null ? 'Nova quadra' : `Editando quadra #${editandoId}` }}</h2>
    <div class="form-linha">
      <label>
        Nome da quadra
        <input v-model="form.nome" placeholder="Ex.: Quadra 4" />
      </label>
      <label>
        Valor por hora (R$)
        <input v-model.number="form.precoPorHora" type="number" min="0.01" step="0.01" inputmode="decimal" />
      </label>
      <label v-if="editandoId !== null" class="check">
        <input v-model="form.ativa" type="checkbox" /> Ativa
      </label>
      <button :disabled="carregando">{{ editandoId === null ? 'Cadastrar' : 'Salvar alterações' }}</button>
      <button v-if="editandoId !== null" type="button" class="secundario" @click="limpar">Cancelar</button>
    </div>
  </form>

  <AlertaErro :mensagem="erro" />

  <table class="tabela">
    <thead>
      <tr><th>#</th><th>Nome</th><th>Valor/hora</th><th>Situação</th><th class="col-acoes">Ações</th></tr>
    </thead>
    <tbody>
      <tr v-for="q in quadras" :key="q.id" :class="{ inativo: !q.ativa }">
        <td>{{ q.id }}</td>
        <td>{{ q.nome }}</td>
        <td>{{ formatarMoeda(q.precoPorHora) }}</td>
        <td>{{ q.ativa ? 'Ativa' : 'Inativa' }}</td>
        <td class="col-acoes">
          <button type="button" class="link" @click="editar(q)">Editar</button>
          <button type="button" class="link" :disabled="carregando" @click="alternar(q)">
            {{ q.ativa ? 'Desativar' : 'Reativar' }}
          </button>
        </td>
      </tr>
      <tr v-if="!quadras.length && !carregando">
        <td colspan="5" class="vazio">Nenhuma quadra cadastrada.</td>
      </tr>
    </tbody>
  </table>
</template>
