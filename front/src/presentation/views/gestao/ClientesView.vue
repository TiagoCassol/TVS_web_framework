<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useClientes } from '@/application/useClientes'
import { somenteDigitos, type Cliente } from '@/domain/cliente'
import AlertaErro from '../../components/AlertaErro.vue'
import { mascaraCpf, mascaraTelefone } from '../../formatadores'

const { clientes, carregando, erro, carregar, criar, atualizar, desativar, reativar } = useClientes()
const vazio = () => ({ nome: '', cpf: '', telefone: '', email: '', ativo: true })
const form = reactive(vazio())
// null = cadastrando um novo cliente; número = editando o cliente com esse id.
const editandoId = ref<number | null>(null)
const busca = ref('')

const filtrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  if (!termo) return clientes.value
  const digitos = somenteDigitos(termo)
  return clientes.value.filter(
    (c) =>
      c.nome.toLowerCase().includes(termo) ||
      c.email.toLowerCase().includes(termo) ||
      (digitos && (c.cpf.includes(digitos) || c.telefone.includes(digitos))),
  )
})

function limpar() {
  editandoId.value = null
  Object.assign(form, vazio())
  erro.value = null
}

function editar(c: Cliente) {
  editandoId.value = c.id
  Object.assign(form, {
    nome: c.nome,
    cpf: mascaraCpf(c.cpf),
    telefone: mascaraTelefone(c.telefone),
    email: c.email,
    ativo: c.ativo,
  })
  erro.value = null
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function salvar() {
  const { ativo, ...dados } = form
  const ok =
    editandoId.value === null
      ? await criar(dados)
      : await atualizar(editandoId.value, dados, ativo)
  if (ok) limpar()
}

async function alternar(c: Cliente) {
  if (!c.ativo) return reativar(c)
  if (window.confirm(`Desativar ${c.nome}? O histórico de reservas é mantido.`)) await desativar(c)
}

onMounted(carregar)
</script>

<template>
  <h1>Clientes</h1>

  <form class="cartao" @submit.prevent="salvar">
    <h2 class="form-titulo">{{ editandoId === null ? 'Novo cliente' : `Editando cliente #${editandoId}` }}</h2>
    <div class="form-linha">
      <label>Nome <input v-model="form.nome" autocomplete="off" /></label>
      <label>
        CPF
        <input
          :value="form.cpf"
          inputmode="numeric"
          placeholder="000.000.000-00"
          @input="form.cpf = mascaraCpf(($event.target as HTMLInputElement).value)"
        />
      </label>
      <label>
        Telefone
        <input
          :value="form.telefone"
          inputmode="tel"
          placeholder="(51) 99999-0000"
          @input="form.telefone = mascaraTelefone(($event.target as HTMLInputElement).value)"
        />
      </label>
      <label>E-mail (opcional) <input v-model="form.email" type="email" /></label>
      <label v-if="editandoId !== null" class="check">
        <input v-model="form.ativo" type="checkbox" /> Ativo
      </label>
      <button :disabled="carregando">{{ editandoId === null ? 'Cadastrar' : 'Salvar alterações' }}</button>
      <button v-if="editandoId !== null" type="button" class="secundario" @click="limpar">Cancelar</button>
    </div>
  </form>

  <AlertaErro :mensagem="erro" />

  <label class="busca">
    Buscar
    <input v-model="busca" placeholder="Nome, CPF, telefone ou e-mail" />
  </label>

  <table class="tabela">
    <thead>
      <tr>
        <th>#</th><th>Nome</th><th>CPF</th><th>Telefone</th><th>E-mail</th><th>Situação</th>
        <th class="col-acoes">Ações</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="c in filtrados" :key="c.id" :class="{ inativo: !c.ativo }">
        <td>{{ c.id }}</td>
        <td>{{ c.nome }}</td>
        <td>{{ mascaraCpf(c.cpf) }}</td>
        <td>{{ mascaraTelefone(c.telefone) }}</td>
        <td>{{ c.email || '—' }}</td>
        <td>{{ c.ativo ? 'Ativo' : 'Inativo' }}</td>
        <td class="col-acoes">
          <button type="button" class="link" @click="editar(c)">Editar</button>
          <button type="button" class="link" :disabled="carregando" @click="alternar(c)">
            {{ c.ativo ? 'Desativar' : 'Reativar' }}
          </button>
        </td>
      </tr>
      <tr v-if="!filtrados.length && !carregando">
        <td colspan="7" class="vazio">
          {{ clientes.length ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado.' }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
