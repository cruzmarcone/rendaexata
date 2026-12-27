# Simulador: Amortizar Financiamento ou Investir?

Aplicação web em **Next.js (App Router)**, **TypeScript**, **Tailwind CSS** e **Recharts** para comparar matematicamente se vale mais a pena usar aportes extras para amortizar um financiamento (**SAC** ou **Price**) ou investir em **Renda Fixa** (com ou sem Imposto de Renda regressivo).

## Como rodar localmente

```bash
cd simulador-amortizacao
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Scripts disponíveis

- `npm run dev` — servidor de desenvolvimento
- `npm run typecheck` — verificação de tipos TypeScript (`tsc --noEmit`)
- `npm run lint` — verificação de lint (`next lint`)
- `npm test` — executa os testes unitários em `src/lib/__tests__/finance.test.ts` com Vitest
- `npm run build` — gera o build estático em `out/` (`output: 'export'`)
