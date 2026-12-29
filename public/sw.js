const CACHE_NAME = "painel-despesas-v1"
const APP_SHELL = self.registration.scope

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const resposta = await fetch(APP_SHELL, { cache: "reload" })
      if (!resposta.ok) {
        throw new Error(`Não foi possível armazenar a interface: ${resposta.status}`)
      }

      const html = await resposta.clone().text()
      const arquivosDaInterface = Array.from(
        html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
        (correspondencia) => new URL(correspondencia[1], APP_SHELL).href,
      )
      const cache = await caches.open(CACHE_NAME)
      await cache.put(APP_SHELL, resposta)
      await cache.addAll([
        new URL("manifest.webmanifest", APP_SHELL).href,
        new URL("app-icon.svg", APP_SHELL).href,
        new URL("favicon.svg", APP_SHELL).href,
        ...arquivosDaInterface,
      ])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const nomesDosCaches = await caches.keys()
      await Promise.all(
        nomesDosCaches
          .filter(
            (nome) =>
              nome.startsWith("painel-despesas-") && nome !== CACHE_NAME,
          )
          .map((nome) => caches.delete(nome)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener("fetch", (event) => {
  const requisicao = event.request
  const url = new URL(requisicao.url)
  if (
    requisicao.method !== "GET" ||
    url.origin !== self.location.origin ||
    !url.href.startsWith(self.registration.scope)
  ) {
    return
  }

  if (requisicao.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME)
        try {
          const resposta = await fetch(requisicao)
          if (resposta.ok) await cache.put(APP_SHELL, resposta.clone())
          return resposta
        } catch (erro) {
          const respostaEmCache =
            (await cache.match(requisicao)) ?? (await cache.match(APP_SHELL))
          if (respostaEmCache) return respostaEmCache
          throw erro
        }
      })(),
    )
    return
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME)
      const respostaEmCache = await cache.match(requisicao)
      if (respostaEmCache) return respostaEmCache

      const resposta = await fetch(requisicao)
      if (resposta.ok) await cache.put(requisicao, resposta.clone())
      return resposta
    })(),
  )
})
