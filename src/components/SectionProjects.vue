<template>
  <section id="projects" class="section-frame" aria-labelledby="projects-title">
    <div class="shell projects-content">
      <h2 id="projects-title" class="section-title">Projetos</h2>

      <article :id="featured.id" class="featured-project">
        <div class="project-overview">
          <p class="eyebrow">{{ featured.category }}</p>
          <h3>{{ featured.title }}</h3>
          <p class="prose">{{ featured.description }}</p>
          <ul class="project-stack" aria-label="Tecnologias">
            <li v-for="tech in featured.stack" :key="tech">{{ tech }}</li>
          </ul>
          <a class="text-link" :href="featured.url" target="_blank" rel="noopener noreferrer">
            Abrir {{ featured.title }} <span aria-hidden="true">↗</span>
          </a>
        </div>
        <dl class="case-details">
          <div v-for="detail in featured.caseStudy" :key="detail.label">
            <dt>{{ detail.label }}</dt>
            <dd class="prose">{{ detail.text }}</dd>
          </div>
        </dl>
      </article>

      <div class="project-grid">
        <article v-for="project in otherProjects" :id="project.id" :key="project.id" class="project-card">
          <img :src="images[project.id]" :alt="project.imageAlt" loading="lazy" width="960" height="480">
          <div class="project-overview">
            <p class="eyebrow">{{ project.category }}</p>
            <h3>{{ project.title }}</h3>
            <p class="prose">{{ project.description }}</p>
            <ul class="project-stack" aria-label="Tecnologias">
              <li v-for="tech in project.stack" :key="tech">{{ tech }}</li>
            </ul>
            <a class="text-link" :href="project.url" target="_blank" rel="noopener noreferrer">
              Abrir {{ project.title }} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import portfolio from '../portfolio.json'
import acsocialImage from '../assets/acsaude.webp'
import unpnewsImage from '../assets/unpnews.webp'

const [featured, ...otherProjects] = portfolio.projects
const images = { acsocial: acsocialImage, unpnews: unpnewsImage }
</script>

<style scoped>
.projects-content {
  display: grid;
  gap: clamp(16px, 3vw, 30px);
}
.featured-project, .project-card {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface);
}
.featured-project {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  border-top-color: var(--violet);
  background: linear-gradient(135deg, #211735, var(--surface) 55%);
}
.project-overview {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 12px;
  padding: clamp(18px, 3.5vw, 36px);
}
.project-overview h3 {
  margin: 0;
  font-size: clamp(1.65rem, 4vw, 2.85rem);
  font-weight: 750;
  line-height: 1.05;
  letter-spacing: -.055em;
}
.project-overview .project-stack {
  margin-block: 3px;
}
.case-details {
  display: grid;
  align-content: center;
  gap: 19px;
  margin: 0;
  padding: clamp(18px, 3.5vw, 36px);
  border-left: 1px solid var(--line);
}
.case-details dt {
  color: var(--cyan);
  font: 500 .83rem/1.5 var(--mono);
}
.case-details dd {
  margin: 3px 0 0;
}
.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: inherit;
}
.project-card img {
  display: block;
  width: 100%;
  aspect-ratio: 2 / 1;
  height: auto;
  border-bottom: 1px solid var(--line);
  object-fit: cover;
  object-position: top;
}
.project-card h3 {
  font-size: clamp(1.55rem, 3vw, 2rem);
}
@media (max-width: 740px) {
  .featured-project, .project-grid { grid-template-columns: 1fr; }
  .case-details {
    border-top: 1px solid var(--line);
    border-left: 0;
  }
}
</style>
