<template>
  <header class="site-header">
    <div class="shell mast">
      <a class="wordmark" href="#home" :aria-label="profile.givenName + ' ' + profile.familyName + ' — início'">
        {{ profile.givenName }}<span aria-hidden="true">.</span>{{ profile.familyName }}
      </a>
      <nav class="navigation" aria-label="Navegação principal">
        <a href="#projects">Projetos</a>
        <a href="#journey">Trajetória</a>
        <a href="#about">Sobre</a>
        <a href="#contact">Contato</a>
      </nav>
    </div>
  </header>
</template>

<script setup>
import portfolio from '../portfolio.json'

const { profile } = portfolio
</script>

<style scoped>
.site-header {
  position: sticky;
  z-index: 2;
  top: 0;
  border-bottom: 1px solid var(--line);
  background: var(--background);
}
.mast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0 24px;
  min-height: 68px;
}
.wordmark, .navigation a {
  text-decoration: none;
}
.wordmark {
  font-weight: 750;
  letter-spacing: -.035em;
}
.wordmark span {
  color: var(--violet);
}
.navigation {
  display: flex;
  flex-wrap: wrap;
  gap: 0 clamp(12px, 2vw, 25px);
  color: var(--muted);
  font-size: .875rem;
}
.navigation a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.navigation a:hover, .wordmark:hover {
  color: var(--cyan);
}
@media (max-width: 700px) {
  .mast {
    flex-direction: column;
    align-items: flex-start;
    padding-top: 10px;
  }
  .wordmark {
    display: inline-flex;
    align-items: center;
    min-height: 32px;
  }
}
</style>
