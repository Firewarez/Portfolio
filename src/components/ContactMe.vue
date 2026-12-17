<template>
  <section id="contact" class="section-frame" aria-labelledby="contact-title">
    <div class="shell section-columns">
      <div class="contact-intro">
        <h2 id="contact-title" class="section-title">Contato</h2>
        <p class="prose">Vamos conversar sobre projetos e oportunidades de desenvolvimento.</p>
      </div>
      <div class="contact-options">
        <form v-if="API_URL" class="contact-form" @submit.prevent="handleSubmit">
          <div class="contact-fields">
            <label for="contact-name">
              Nome
              <input id="contact-name" v-model="name" type="text" autocomplete="name" required maxlength="200">
            </label>
            <label for="contact-email">
              E-mail
              <input id="contact-email" v-model="email" type="email" autocomplete="email" required maxlength="300">
            </label>
          </div>
          <label for="contact-message">
            Mensagem <span class="field-limit">até 5.000 caracteres</span>
            <textarea id="contact-message" v-model="message" rows="4" required maxlength="5000"></textarea>
          </label>
          <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          <p v-if="sent" class="form-success" role="status">Mensagem enviada com sucesso.</p>
          <button class="site-button site-button--primary" type="submit" :disabled="sending">
            {{ sending ? 'Enviando…' : 'Enviar mensagem' }}
          </button>
        </form>
        <ul class="contact-links" aria-label="Perfis públicos e currículo">
          <li v-for="link in links" :key="link.label">
            <a class="site-button" :href="link.url" target="_blank" rel="noopener noreferrer">
              {{ link.label }} <span aria-hidden="true">↗</span>
            </a>
          </li>
          <li><a class="site-button" :href="resumeUrl" download="Curriculum_Vitae_Arthur_Barcelos.pdf">Currículo <span aria-hidden="true">↓</span></a></li>
        </ul>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { API_URL } from '../api.js'
import portfolio from '../portfolio.json'

const { links } = portfolio
const resumeUrl = process.env.BASE_URL + 'Curriculum Vitae.pdf'
const name = ref('')
const email = ref('')
const message = ref('')
const sending = ref(false)
const sent = ref(false)
const error = ref('')
const responseMessages = {
  400: 'Confira os campos, o formato do e-mail e os limites antes de enviar.',
  413: 'A mensagem é grande demais. Reduza o texto e tente novamente.',
  429: 'Muitas tentativas. Aguarde um minuto e tente novamente.',
}

async function handleSubmit() {
  if (sending.value) return
  sent.value = false
  error.value = ''
  if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
    error.value = 'Preencha o nome, o e-mail e a mensagem.'
    return
  }
  sending.value = true
  try {
    const res = await fetch(API_URL + '/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value, email: email.value, message: message.value }),
    })
    if (!res.ok) {
      error.value = responseMessages[res.status] || 'Não foi possível enviar agora. Tente novamente.'
      return
    }
    name.value = ''
    email.value = ''
    message.value = ''
    sent.value = true
  } catch {
    error.value = 'A conexão falhou. Tente novamente.'
  } finally {
    sending.value = false
  }
}
</script>

<style scoped>
.contact-intro .prose {
  margin-top: 12px;
  max-width: 34ch;
}
.contact-options, .contact-form {
  display: grid;
  gap: 16px;
  min-width: 0;
}
.contact-form {
  align-items: start;
  padding: clamp(16px, 3vw, 28px);
  border: 1px solid var(--line);
  border-radius: 11px;
  background: var(--surface);
}
.contact-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.contact-form label {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
  min-width: 0;
  font-size: .9rem;
}
.field-limit {
  color: var(--muted);
  font-size: .78rem;
}
.contact-form input, .contact-form textarea {
  width: 100%;
  min-width: 0;
  padding: 9px 11px;
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--background);
  color: var(--ink);
  font: inherit;
  font-size: 1rem;
}
.contact-form textarea {
  resize: vertical;
}
.contact-form button {
  justify-self: start;
}
.form-error, .form-success {
  margin: 0;
}
.form-error {
  color: #ffc0cf;
}
.form-success {
  color: var(--cyan);
}
.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (max-width: 530px) {
  .contact-fields { grid-template-columns: 1fr; }
}
</style>
