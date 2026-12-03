import bcrypt from 'bcrypt';
import { prisma } from '../src/lib/prisma';

async function main() {
  const count = await prisma.user.count();

  if (count !== 0) {
    throw new Error('Bootstrap stopped: users already exist.');
  }

  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) {
    throw new Error('Valid email and password of at least 8 characters are required.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'ADMIN',
    },
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  console.log('First admin created successfully:');
  console.log(admin);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });






