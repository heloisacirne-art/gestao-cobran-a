This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Banco de dados local (desenvolvimento)

Enquanto o Supabase real não está configurado, o projeto roda contra um Postgres
embutido (PGlite) que não exige instalar nada no sistema:

```bash
npm run db:local   # sobe o Postgres embutido em 127.0.0.1:5433 (deixe rodando)
npm run db:seed    # cria o profile "sistema" usado como autor das importações
npm run dev         # em outro terminal
```

O `.env` já aponta para esse banco local. Quando o Supabase real estiver
disponível, troque `DATABASE_URL`/`DIRECT_URL` pelas credenciais reais e rode
`npx prisma migrate dev --name init` para gerar o histórico de migrations
formal (o banco local usa `prisma db push`, sem migrations, porque o PGlite
não suporta o shadow database que `migrate dev` precisa criar).

A tela **Importar relatório Movere** (`/import`) sobe o .xlsx exportado do
Movere, faz upsert de clientes/títulos e infere como quitado qualquer título
que estava aberto e não apareceu no novo relatório.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
