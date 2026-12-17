const { defineConfig } = require('@vue/cli-service')
const { profile, links, projects } = require('./src/portfolio.json')

const publicPath = process.env.VUE_APP_PUBLIC_PATH || '/'
const defaultHost = publicPath === '/Portfolio/'
  ? 'https://firewarez.github.io'
  : 'https://arthurbarcelosportfolio.netlify.app'
const site = new URL(process.env.VUE_APP_SITE_URL || publicPath, defaultHost)
site.pathname = site.pathname.replace(/\/+$/, '') + '/'
site.search = ''
site.hash = ''

const name = profile.givenName + ' ' + profile.familyName
const seo = {
  name,
  title: name + ' | ' + profile.role,
  description: profile.description,
  canonical: site.href,
  shareImage: new URL('og-image.png', site).href,
  shareImageAlt: name + ', ' + profile.role + ', e o projeto ' + projects[0].title,
  schema: JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: site.href,
    mainEntity: {
      '@type': 'Person',
      '@id': site.href + '#home',
      name,
      jobTitle: profile.role,
      url: site.href,
      sameAs: links.map(link => link.url),
    },
  }).replace(/</g, '\\u003c'),
  profile,
  links,
  projects,
}

module.exports = defineConfig({
  publicPath,
  transpileDependencies: ['quasar'],
  chainWebpack(config) {
    config.plugin('html').tap(([options]) => [{ ...options, seo }])
  },
  pluginOptions: {
    quasar: {
      importStrategy: 'kebab',
      rtlSupport: true,
    },
  },
})
