<template>
    <MainPage />
</template>

<script setup>

import MainPage from './components/MainPage.vue'
import { trackPageView } from './analytics.js'
import { onMounted } from 'vue'

onMounted(() => {
    trackPageView(window.location.pathname)
})

</script>
