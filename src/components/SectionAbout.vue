<template>
  <section id="about" class="section-frame" aria-labelledby="about-title">
    <div class="shell section-columns">
      <h2 id="about-title" class="section-title">Sobre mim</h2>
      <div class="about-copy">
        <p v-for="paragraph in profile.about" :key="paragraph" class="prose">{{ paragraph }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import portfolio from '../portfolio.json'

const { profile } = portfolio
</script>

<style scoped>
.about-copy {
  display: grid;
  gap: 14px;
  max-width: 65ch;
  font-size: clamp(1rem, 2vw, 1.12rem);
}
.about-copy > :first-child {
  color: var(--ink);
}
</style>
