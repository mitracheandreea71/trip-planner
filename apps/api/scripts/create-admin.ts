import 'dotenv/config';
import { hash } from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_INITIAL_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || 'Administrator';
const connectionString = process.env.DATABASE_URL;

if (!email || !password || !connectionString) {
  throw new Error('ADMIN_EMAIL, ADMIN_INITIAL_PASSWORD, and DATABASE_URL must be set.');
}
if (
  password.length < 16 ||
  password.length > 128 ||
  !/[a-z]/.test(password) ||
  !/[A-Z]/.test(password) ||
  !/\d/.test(password) ||
  !/[^A-Za-z0-9]/.test(password)
) {
  throw new Error('ADMIN_INITIAL_PASSWORD must be 16-128 characters and include lower/upper case, a number, and a symbol.');
}
if (name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('ADMIN_EMAIL must be valid and ADMIN_NAME must be at most 80 characters.');
}

async function provisionAdmin(email: string, password: string, name: string, connectionString: string) {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    const passwordHash = await hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { role: 'ADMIN', isActive: true },
      create: { name, email, passwordHash, role: 'ADMIN', isActive: true },
      select: { id: true },
    });
    console.log('Administrator account provisioned.');
  } finally {
    await prisma.$disconnect();
  }
}

await provisionAdmin(email, password, name, connectionString);
