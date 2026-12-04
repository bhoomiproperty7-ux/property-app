
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();
async function main() {
  try {
    const user = await prisma.user.findFirst();
    console.log('SUCCESS! First user:', user?.email);
  } catch (e) {
    console.error('FAIL:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}
main();
