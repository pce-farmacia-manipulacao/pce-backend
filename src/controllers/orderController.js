const prisma = require('../config/prisma');

// RF02 - Consultar histórico de compras
exports.getHistory = async (req, res) => {
  try {
    // Busca pedidos APENAS do usuário logado (req.userId vem do middleware)
    const orders = await prisma.order.findMany({
      where: { userId: req.userId },
      include: { items: true }, // Traz os itens do pedido também
      orderBy: { createdAt: 'desc' } // Do mais recente para o mais antigo
    });

    return res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar histórico de pedidos.' });
  }
};

// RF03 e RF04 - Repetir pedido com validação de receita
exports.repeatOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // 1. Busca o pedido original
    const originalOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    if (!originalOrder) {
      return res.status(404).json({ error: 'Pedido original não encontrado.' });
    }

    // 2. Verifica se o pedido pertence ao usuário logado
    if (originalOrder.userId !== req.userId) {
      return res.status(403).json({ error: 'Acesso negado. Este pedido não é seu.' });
    }

    // 3. RF04 - Validação de Receita
    // Busca se o usuário tem alguma receita inválida ou vencida
    const prescriptions = await prisma.prescription.findMany({
      where: { userId: req.userId }
    });

    const hasInvalidPrescription = prescriptions.some(
      (pres) => !pres.isValid || new Date(pres.expiresAt) < new Date()
    );

    if (hasInvalidPrescription) {
      return res.status(400).json({ 
        error: 'Não é possível repetir o pedido. Você possui receitas vencidas ou inválidas que precisam ser renovadas.' 
      });
    }

    // 4. Cria o novo pedido copiando os itens do antigo
    const newOrder = await prisma.order.create({
      data: {
        userId: req.userId,
        status: 'PENDENTE',
        total: originalOrder.total,
        items: {
          create: originalOrder.items.map((item) => ({
            productName: item.productName,
            quantity: item.quantity,
            price: item.price
          }))
        }
      },
      include: { items: true }
    });

    return res.status(201).json({ 
      message: 'Pedido repetido com sucesso!', 
      order: newOrder 
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao repetir o pedido.' });
  }
};