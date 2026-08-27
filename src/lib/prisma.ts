import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

// Adapter node-postgres (em vez do engine nativo do Prisma): usa prepared
// statements sem nome, o que evita colisões de "prepared statement already
// exists" com o Postgres local embutido (PGlite) usado em desenvolvimento —
// ver README ("Banco de dados local"). max: 1 porque o PGlite aceita só uma
// conexão física por vez.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 1 });

// Evita recriar o client a cada hot-reload em desenvolvimento.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
