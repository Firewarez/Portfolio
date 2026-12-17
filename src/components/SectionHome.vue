<template>
  <section id="home" aria-labelledby="home-title" class="hero">
    <div class="shell hero-layout">
      <div class="hero-copy">
        <p class="eyebrow">{{ profile.role }}</p>
        <h1 id="home-title">{{ profile.givenName }} <span>{{ profile.familyName }}</span></h1>
        <p class="prose hero-lead">{{ profile.headline }}</p>
        <div class="hero-actions">
          <a class="site-button site-button--primary" href="#projects">Ver projetos <span aria-hidden="true">↘</span></a>
          <a class="site-button" :href="resumeUrl" download="Curriculum_Vitae_Arthur_Barcelos.pdf">Baixar currículo</a>
        </div>
      </div>
      <a class="hero-feature" :href="'#' + featured.id">
        <div class="feature-copy">
          <p class="eyebrow">Projeto em destaque</p>
          <strong>{{ featured.title }}</strong>
          <p>{{ featured.summary }}</p>
        </div>
        <span class="feature-arrow" aria-hidden="true">↘</span>
      </a>
    </div>

    <div class="project-rail">
      <div class="shell project-index">
        <a v-for="project in projects" :key="project.id" :href="'#' + project.id">
          <strong>{{ project.title }}</strong>
          <span>{{ project.category }}</span>
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import portfolio from '../portfolio.json'

const { profile, projects } = portfolio
const featured = projects[0]
const resumeUrl = process.env.BASE_URL + 'Curriculum Vitae.pdf'
</script>

<style scoped>
.hero-layout {
  display: grid;
  min-height: clamp(430px, 47vw, 555px);
  grid-template-columns: minmax(0, 1.06fr) minmax(0, .94fr);
  align-items: center;
  gap: clamp(26px, 6vw, 78px);
  padding-block: clamp(40px, 6vw, 82px);
}
.hero-copy {
  display: grid;
  justify-items: start;
  gap: 16px;
}
.hero-copy h1 {
  margin: 0;
  font-size: clamp(3.35rem, 8.2vw, 7.3rem);
  font-weight: 800;
  line-height: .93;
  letter-spacing: -.068em;
}
.hero-copy h1 span {
  display: block;
  color: var(--violet);
}
.hero-lead {
  max-width: 38ch;
  font-size: clamp(1rem, 1.8vw, 1.17rem);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}
.hero-feature {
  position: relative;
  display: grid;
  min-height: clamp(230px, 30vw, 360px);
  align-content: end;
  overflow: hidden;
  isolation: isolate;
  padding: clamp(19px, 3vw, 34px);
  border: 1px solid #6b548f;
  border-radius: 13px;
  background: #19122f;
  text-decoration: none;
}
.hero-feature::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  background:
    linear-gradient(to top, #150e29 8%, transparent 73%),
    repeating-linear-gradient(45deg, transparent 0 29px, #a789ff32 30px 31px),
    repeating-linear-gradient(135deg, transparent 0 33px, #83e5ff28 34px 35px),
    radial-gradient(ellipse at 78% 14%, #294c88, #4e3384 34%, #1a1231 78%);
  content: '';
}
.hero-feature::after {
  position: absolute;
  top: 25px;
  right: 25px;
  width: 74px;
  height: 40px;
  border-top: 1px solid var(--cyan);
  border-right: 1px solid var(--cyan);
  content: '';
}
.hero-feature:hover {
  border-color: var(--cyan);
}
.feature-copy .eyebrow {
  color: var(--cyan);
}
.feature-copy strong {
  display: block;
  margin-block: 5px;
  font-size: clamp(2rem, 4.1vw, 3rem);
  font-weight: 750;
  letter-spacing: -.055em;
  line-height: 1;
}
.feature-copy > p:last-child {
  margin: 0;
  color: var(--muted);
}
.feature-arrow {
  position: absolute;
  top: 29px;
  right: 32px;
  color: var(--cyan);
  font: 500 1rem var(--mono);
}
.project-rail {
  border-top: 1px solid var(--line);
}
.project-index {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.project-index a {
  display: grid;
  align-content: center;
  min-height: 69px;
  padding: 11px clamp(0px, 2vw, 20px);
  text-decoration: none;
}
.project-index a:first-child {
  padding-left: 0;
}
.project-index a + a {
  border-left: 1px solid var(--line);
}
.project-index a:hover strong {
  color: var(--cyan);
}
.project-index span {
  color: var(--muted);
  font-size: .78rem;
}
@media (max-width: 700px) {
  .hero-layout { grid-template-columns: 1fr; }
  .hero-copy h1 { font-size: clamp(3rem, 14vw, 6.2rem); }
  .hero-feature { min-height: 208px; }
  .project-index a { padding-inline: 8px; }
  .project-index strong { font-size: .8rem; }
  .project-index span { font-size: .7rem; }
}
</style>
