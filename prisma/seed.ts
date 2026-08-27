import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { SYSTEM_PROFILE_ID } from "../src/lib/system-profile.ts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL, max: 1 });
const prisma = new PrismaClient({ adapter });

/**
 * Perfil provisório usado como autor das importações enquanto a autenticação
 * (Supabase Auth) ainda não está implementada. Ver src/lib/system-profile.ts.
 */
async function main() {
  await prisma.profile.upsert({
    where: { id: SYSTEM_PROFILE_ID },
    update: {},
    create: {
      id: SYSTEM_PROFILE_ID,
      email: "heloisacirne@gmail.com",
      fullName: "Heloisa Cirne",
      role: "ADMIN",
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
