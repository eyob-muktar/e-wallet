import { PrismaClient, TransactionStatus } from '@prisma/client';
import { faker } from '@faker-js/faker';
import { Decimal } from '@prisma/client/runtime/library';

const prisma = new PrismaClient();

async function main() {
  // Seed 5 Users
  const users = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      prisma.user.create({
        data: {
          email: faker.internet.email(),
          password: faker.internet.password(),
          name: faker.person.fullName(),
          balance: new Decimal(faker.number.int({ min: 0, max: 100000 })),
          role: 'USER',
          createdAt: new Date(),
        },
      }),
    ),
  );

  // Seed 10 Events
  await Promise.all(
    Array.from({ length: 10 }).map(() => {
      const owner = faker.helpers.arrayElement(users);
      const status = faker.helpers.arrayElement([
        TransactionStatus.PENDING,
        TransactionStatus.APPROVED,
        TransactionStatus.REJECTED,
      ]);
      const amount = new Decimal(faker.number.float({ min: 10, max: 5000 }));
      return prisma.transaction.create({
        data: {
          status,
          type: faker.helpers.arrayElement(['DEPOSIT', 'WITHDRAWAL']),
          amount,
          paymentMethod: faker.helpers.arrayElement([
            'Bank Transfer',
            'Credit Card',
            'Paypal',
          ]),
          referenceNumber: faker.finance.transactionDescription(),
          accountNumber: faker.finance.accountNumber(),
          adminRemark: status === 'PENDING' ? null : faker.lorem.sentence(),
          userId: owner.id,
        },
      });
    }),
  );

  console.log('✅ Full database seed completed.');
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
