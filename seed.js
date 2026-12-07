const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando a limpeza do banco...');

  // 1. Limpa o banco para não duplicar dados se rodar de novo
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.prescription.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.user.deleteMany();

  console.log('Criando usuário...');
  // 2. Cria um Usuário Cliente
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('senha123', salt);

  const user = await prisma.user.create({
    data: {
      name: 'Luiz Teste',
      email: 'luiz@teste.com',
      password: passwordHash,
      role: 'CLIENTE',
      lgpdConsent: true,
    },
  });
  
  // Cria o Usuário Farmacêutico
  const farmaceutico = await prisma.user.create({
    data: {
      name: 'Farmacêutico Teste',
      email: 'farma@teste.com',
      password: passwordHash, // Usa a mesma senha criptografada 'senha123'
      role: 'FARMACEUTICO',
      lgpdConsent: true,
    },
  });
  console.log('Usuário Farmacêutico criado:', farmaceutico.email);


  console.log('Criando receita inválida (para testar o RF04)...');
  // 3. Cria uma Receita Inválida
  await prisma.prescription.create({
    data: {
      userId: user.id,
      fileUrl: 'http://exemplo.com/receita.pdf',
      isValid: false, // Inválida de propósito
      expiresAt: new Date('2023-01-01'), 
    },
  });

  console.log('Criando pedido com itens...');
  // 4. Cria um Pedido Antigo com Item
  await prisma.order.create({
    data: {
      userId: user.id,
      status: 'ENTREGUE',
      total: 150.50,
      items: {
        create: [
          {
            productName: 'Fórmula Ansiedade',
            quantity: 1,
            price: 150.50,
          },
        ],
      },
    },
  });

  console.log('Criando cupom de desconto...');
  // 5. Cria um Cupom Válido (Para testar o RF05)
  await prisma.coupon.create({
    data: {
      code: 'BEMVINDO10',
      discount: 10,
      isActive: true,
      expiresAt: new Date('2027-01-01T00:00:00.000Z'), 
    },
  });

  console.log('✅ Seed finalizado com sucesso! Banco populado.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });