<script setup lang="ts">
import { useSessaoCliente } from '@/application/sessaoCliente'

const { cliente, sair } = useSessaoCliente()
</script>

<template>
  <header class="topo topo-publico">
    <RouterLink to="/" class="marca">🎾 Beach Tennis</RouterLink>
    <span class="usuario">
      <template v-if="cliente">
        <span>Olá, {{ cliente.nome.split(' ')[0] }}</span>
        <button type="button" class="link" @click="sair">Sair</button>
      </template>
      <RouterLink v-else to="/cliente/entrar" class="link-discreto">Entrar</RouterLink>
      <RouterLink to="/gestao" class="link-discreto">Área do gestor</RouterLink>
    </span>
  </header>
  <main class="conteudo">
    <RouterView />
  </main>
</template>
