<template>
  <div class="portfolio-site">
    <a class="skip-link" href="#main-content">Ir para o conteúdo</a>
    <NavBar />
    <main id="main-content" tabindex="-1">
      <SectionHome />
      <SectionProjects />
      <SectionJourney />
      <SectionAbout />
      <ContactMe />
    </main>
    <footer class="site-footer">
      <div class="shell footer-inner">
        <span>© {{ year }} {{ profile.givenName }} {{ profile.familyName }}</span>
        <a href="#home">Voltar ao início <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  </div>
</template>

<script setup>
import NavBar from './NavBar.vue'
import SectionHome from './SectionHome.vue'
import SectionProjects from './SectionProjects.vue'
import SectionJourney from './SectionJourney.vue'
import SectionAbout from './SectionAbout.vue'
import ContactMe from './ContactMe.vue'
import portfolio from '../portfolio.json'

const { profile } = portfolio
const year = new Date().getFullYear()
</script>

<style scoped>
.skip-link {
  position: absolute;
  z-index: 3;
  top: 12px;
  left: 12px;
  transform: translateY(-160%);
  padding: 9px 12px;
  background: var(--surface);
}
.skip-link:focus {
  transform: translateY(0);
}
.site-footer {
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: .85rem;
}
.footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-block: 19px;
}
</style>
