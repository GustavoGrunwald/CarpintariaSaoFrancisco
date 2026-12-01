import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";

const globalComPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalComPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

globalComPrisma.prisma = prisma;
