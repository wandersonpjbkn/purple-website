import { describe, it, expect } from 'vitest'

import { isBlogIndexRequest, describeIndexResponse } from '../shared.mjs'

describe('prerender — diagnóstico do índice do blog', () => {
  it('reconhece só o pedido do índice, não o de um post', () => {
    expect(isBlogIndexRequest('https://blog.purplecomunicacao.com.br/index')).toBe(true)
    expect(isBlogIndexRequest('https://blog.purplecomunicacao.com.br/posts/index')).toBe(false)
    expect(isBlogIndexRequest('http://localhost:4180/blog')).toBe(false)
  })

  it('Dado um desafio da Cloudflare, quando o índice falha, então o aviso nomeia o bloqueio', () => {
    const cause = describeIndexResponse({ status: 403, headers: { 'cf-mitigated': 'challenge', server: 'cloudflare' } })

    expect(cause).toBe('HTTP 403, cf-mitigated: challenge, server: cloudflare')
  })

  it('omite cabeçalhos ausentes', () => {
    expect(describeIndexResponse({ status: 500, headers: {} })).toBe('HTTP 500')
  })
})
