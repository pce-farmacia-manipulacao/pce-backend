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