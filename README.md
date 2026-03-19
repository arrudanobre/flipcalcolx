# FlipCalc 🟢

FlipCalc é um sistema SaaS PWA progressivo de gestão de rentabilidade, focado em revendedores de eletrônicos (especialmente celulares, notebooks, tablets e etc.). Ele permite calcular margens em tempo real com base no mercado da OLX, transferir as compras aprovadas diretamente para o estoque, controlar o "aging" (dias parado) e registrar o histórico completo da operação – tudo persistido localmente via `localStorage`.

## 🚀 Funcionalidades Principais

- **Dashboard:** Visão holística do negócio. Acompanha o Lucro Total, Capital Girado, Margem Média, cards com "Top Flips" (itens mais rentáveis), Gráficos de Defasagem em relação ao custo e painéis indicando a saúde de rodízio de caixa (Aging).
- **Calculadora:** Engine de análise visual e síncrona. Digite o Custo, Extras, e insira links da OLX para ter uma apuração imediata se o negócio vale ou não a pena baseado num farol de Veredicto (🚀 Excelente, ⚠️ Atenção, 🚫 Insuficiente ou 💀 Prejuízo).
- **Estoque:** CRUD completo dos seus ativos. Funciona via Modal de cadastro, e lida de forma condicional caso o Item seja um "Celular" (exigindo abas específicas de Bateria, iCloud, Caixa e IMEI).
- **Histórico:** Tabela que contém a listagem de todos os estudos feitos via calculadora. Oferece funcionalidade vitais como Backup (Export/Import de toda a store do Zustand para JSON) e Wipes limpos de conta.

## 🛠️ Stack Tecnológica

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router, Tailwind CSS, TypeScript).
- **Design System:** Tonal Stacking e Glassmorphism. UI baseada no Radix via `shadcn/ui`.
- **Global State:** [Zustand](https://github.com/pmndrs/zustand) (middleware `persist`).
- **Gráficos:** [Recharts](https://recharts.org/en-US/)
- **PWA:** `next-pwa`

## 📦 Como rodar localmente

Certifique-se que você tenha o Node instalado. A pasta do repositório gerada se chama `flipcalc-app`.

```bash
# Navegue até a pasta
cd flipcalc-app

# Instale os pacotes de dependência
npm install

# Rode a infra de desenvolvedor
npm run dev
```

Acesse via [http://localhost:3000/](http://localhost:3000/).

> **Nota sobre Build / PWA**: Para enxergar as capabilities reais de Manifest/PWA, você precisa rodar o build no modo de produção (`npm run build` seguido por `npm run start`).
