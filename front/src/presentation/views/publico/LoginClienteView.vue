<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGateways } from '@/application/injecao'
import { useSessaoCliente } from '@/application/sessaoCliente'
import { useAsync } from '@/application/useAsync'
import {
  cpfValido,
  normalizarNovoCliente,
  somenteDigitos,
  validarNovoCliente,
} from '@/domain/cliente'
import AlertaErro from '../../components/AlertaErro.vue'
import { mascaraCpf, mascaraTelefone } from '../../formatadores'

/*
 * Login simples do cliente (somente para teste): entra pelo CPF, sem senha.
 * Quem ainda não tem cadastro pode se cadastrar aqui mesmo.
 */

const gateways = useGateways()
const { entrar } = useSessaoCliente()
const { carregando, erro, executar } = useAsync()
const router = useRouter()
const route = useRoute()

const modo = ref<'entrar' | 'cadastrar'>('entrar')
const aviso = ref<string | null>(null)
const form = reactive({ cpf: '', nome: '', telefone: '', email: '' })

function trocarModo(novo: 'entrar' | 'cadastrar') {
  modo.value = novo
  erro.value = null
  aviso.value = null
}

function voltarParaOrigem() {
  const voltar = route.query.voltar
  const interno = typeof voltar === 'string' && voltar.startsWith('/') && !voltar.startsWith('//')
  router.replace(interno ? voltar : '/')
}

async function enviarEntrar() {
  if (!cpfValido(form.cpf)) {
    erro.value = 'CPF inválido.'
    return
  }
  const cliente = await executar(() => gateways.clientes.buscarPorCpf(somenteDigitos(form.cpf)))
  if (erro.value) return
  if (cliente) {
    entrar(cliente)
    voltarParaOrigem()
  } else {
    trocarModo('cadastrar')
    aviso.value = 'Não encontramos esse CPF. Complete seus dados para se cadastrar.'
  }
}

async function enviarCadastro() {
  const erros = validarNovoCliente(form)
  if (erros.length) {
    erro.value = erros.join(' ')
    return
  }
  const dados = normalizarNovoCliente(form)
  const cliente = await executar(async () => {
    if (await gateways.clientes.buscarPorCpf(dados.cpf)) return null
    return gateways.clientes.criar(dados)
  })
  if (erro.value) return
  if (!cliente) {
    trocarModo('entrar')
    aviso.value = 'Esse CPF já tem cadastro. Clique em Entrar.'
    return
  }
  entrar(cliente)
  voltarParaOrigem()
}

function enviar() {
  erro.value = null
  return modo.value === 'entrar' ? enviarEntrar() : enviarCadastro()
}
</script>

<template>
  <main class="login">
    <form class="cartao login-cartao" novalidate @submit.prevent="enviar">
      <p class="login-marca">🎾</p>
      <h1>{{ modo === 'entrar' ? 'Entrar' : 'Criar cadastro' }}</h1>
      <p class="login-sub">
        {{
          modo === 'entrar'
            ? 'Informe seu CPF para reservar quadras.'
            : 'Preencha seus dados para começar a reservar.'
        }}
      </p>

      <p v-if="aviso" class="nota">{{ aviso }}</p>

      <label>
        CPF
        <input
          :value="form.cpf"
          inputmode="numeric"
          placeholder="000.000.000-00"
          autofocus
          @input="form.cpf = mascaraCpf(($event.target as HTMLInputElement).value)"
        />
      </label>

      <template v-if="modo === 'cadastrar'">
        <label>Nome completo <input v-model="form.nome" autocomplete="name" /></label>
        <label>
          Telefone / WhatsApp
          <input
            :value="form.telefone"
            inputmode="tel"
            autocomplete="tel"
            placeholder="(51) 99999-0000"
            @input="form.telefone = mascaraTelefone(($event.target as HTMLInputElement).value)"
          />
        </label>
        <label>E-mail (opcional) <input v-model="form.email" type="email" autocomplete="email" /></label>
      </template>

      <AlertaErro :mensagem="erro" />

      <button class="login-botao" :disabled="carregando">
        {{ carregando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : 'Cadastrar' }}
      </button>

      <p class="nota login-demo">
        <template v-if="modo === 'entrar'">
          Ainda não tem cadastro?
          <button type="button" class="link" @click="trocarModo('cadastrar')">Cadastre-se</button>
        </template>
        <template v-else>
          Já tem cadastro?
          <button type="button" class="link" @click="trocarModo('entrar')">Entrar</button>
        </template>
      </p>

      <RouterLink to="/" class="link-discreto login-voltar">← Voltar para o site</RouterLink>
    </form>
  </main>
</template>
