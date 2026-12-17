<template>
  <section id="journey" class="section-frame" aria-labelledby="journey-title">
    <div class="shell section-columns">
      <h2 id="journey-title" class="section-title">Trajetória</h2>
      <ol class="timeline">
        <li v-for="entry in journey" :key="entry.id">
          <p class="eyebrow">{{ entry.period }}</p>
          <h3>{{ entry.title }}</h3>
          <p class="place">{{ entry.place }}</p>
          <p class="prose">{{ entry.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup>
import portfolio from '../portfolio.json'

const { journey } = portfolio
</script>

<style scoped>
.timeline {
  display: grid;
  gap: 32px;
  padding: 0 0 0 25px;
  margin: 0;
  border-left: 1px solid var(--line);
  list-style: none;
}
.timeline li {
  position: relative;
}
.timeline li::before {
  position: absolute;
  top: 8px;
  left: -30px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--violet);
  content: '';
}
.timeline h3 {
  margin: 5px 0 1px;
  font-size: 1.22rem;
  font-weight: 650;
}
.place {
  margin: 0 0 6px;
  color: var(--cyan);
}
</style>
