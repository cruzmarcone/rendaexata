---
description: Regras de SEO técnico, performance, dados estruturados, E-E-A-T e deploy seguro para o Renda Exata (rendaexata.com.br).
---

# Regras de SEO e Performance — Renda Exata (`rendaexata.com.br`)

## 1. Arquitetura Híbrida (HTML Estático + Next.js Static Export)
- **Proibido Tailwind via CDN em produção:** Nunca usar `cdn.tailwindcss.com` nas páginas estáticas (`/`, `/sobre/`, `/privacidade/`, `/termos/`, `/contato/`). O CSS estático deve ser compilado e minificado em `assets/styles.css` via Tailwind CLI (`tailwind.static.config.js` + `styles/static.css`) no GitHub Actions.
- **Next.js (`calculadoras/`):** Projeto unificado com `output: "export"` e `trailingSlash: true` em `next.config.mjs` (sem `basePath`), exportando as 3 rotas `/amortizar-ou-investir/`, `/comparador-renda-fixa/` e `/preco-teto-acoes-fiis/` com paridade de rotas no Nginx.
- **SEO em Client Components:** Nunca colocar texto explicativo, fórmulas ou FAQs exclusivamente dentro de componentes `"use client"` que dependam de `useEffect` para aparecer. Todo conteúdo textual da calculadora deve ser renderizado no HTML estático inicial.

## 2. Metadados, URLs Canônicas e Sitemap
- Toda página deve ter `<title>` único (idealmente 50–60 caracteres) com a palavra-chave principal no início e `<meta name="description">` (140–155 caracteres) com proposta clara.
- Incluir `<link rel="canonical" href="https://rendaexata.com.br/caminho-da-pagina/">` absoluto **apontando para o próprio URL canônico de cada página** (nunca apontar todas as páginas para a home), tanto no HTML estático quanto via `metadata.alternates.canonical` no Next.js.
- Atualizar `sitemap.xml` sempre que uma página institucional ou nova calculadora for publicada. Nunca incluir URLs de ferramentas não lançadas ("Em Breve") no sitemap.
- Manter `<html lang="pt-BR">` e tags Open Graph (`og:locale="pt_BR"`, `og:type`, `og:title`, `og:description`, `og:url`, `og:image="https://rendaexata.com.br/og-image.png"`, `og:site_name="Renda Exata"`).

## 3. Dados Estruturados (JSON-LD)
- **Home (`/`):** Usar `@graph` com `@type: "WebSite"` e `@type: "Organization"` (incluindo `url`, `logo`, `email` e `contactPoint`).
- **Página `/sobre/`:** Usar `@type: "AboutPage"` referenciando a `Organization`.
- **Páginas de Calculadoras (`/amortizar-ou-investir/`, `/comparador-renda-fixa/`, `/preco-teto-acoes-fiis/`):** Incluir dois schemas válidos no HTML estático:
  1. `SoftwareApplication` (com `applicationCategory: "FinanceApplication"`, `operatingSystem: "Web"`, `inLanguage: "pt-BR"`, `isAccessibleForFree: true`, `offers: { "@type": "Offer", "price": "0", "priceCurrency": "BRL" }`).
  2. `FAQPage` espelhando exatamente as perguntas e respostas visíveis na página.

## 4. E-E-A-T (Nicho Financeiro / YMYL)
- Por atuar em finanças pessoais (tema YMYL), toda página de ferramenta deve exibir de forma visível no HTML:
  - Metodologia resumida e fórmulas utilizadas (ex.: conversão de taxa anual para mensal, alíquotas do IR regressivo).
  - Ano/data de última revisão das regras tributárias (ex.: "Regras tributárias (IR regressivo) revisadas em 2026").
  - Link direto para `/sobre/` (transparência editorial) e aviso educativo de que não se trata de recomendação financeira.

## 5. Performance e Nginx
- Garantir que `next/font/google` use `display: "swap"`.
- No Nginx (`/var/www/rendaexata.com.br/`), manter compressão Gzip/Brotli ativa, cache imutável (`Cache-Control: public, max-age=31536000, immutable`) para `/_next/static/*` (e `/amortizar-ou-investir/_next/static/*` enquanto houver regra legada) e revalidação curta (`no-cache`) para arquivos `.html`.

## 6. Segurança no Deploy (`rsync`)
- No `.github/workflows/deploy.yml`, manter `--exclude='.agents/'`, `--exclude='.agent/'`, `--exclude='styles/'` e `--exclude='tailwind.static.config.js'` no `rsync` da raiz para não expor regras internas nem arquivos de build no servidor web.
