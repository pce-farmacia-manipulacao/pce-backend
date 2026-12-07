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

// RF03, RF04 e RF05 - Repetir pedido com validação de receita e cupom
exports.repeatOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { couponCode } = req.body; // <-- Recebe o cupom do frontend

    // 1. Busca o pedido original
    const originalOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    if (!originalOrder) {
      return res.status(404).json({ error: 'Pedido original não encontrado.' });
    }

    if (originalOrder.userId !== req.userId) {
      return res.status(403).json({ error: 'Acesso negado. Este pedido não é seu.' });
    }

    // 2. RF04 - Validação de Receita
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

    // 3. Lógica do Cupom (RF05)
    let finalTotal = originalOrder.total;
    let appliedCouponId = null;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
      
      // Verifica se o cupom existe, está ativo e não venceu
      if (coupon && coupon.isActive && new Date(coupon.expiresAt) > new Date()) {
        appliedCouponId = coupon.id;
        
        // Calcula o desconto (ex: 10% de 150 = 15)
        const discountAmount = originalOrder.total * (coupon.discount / 100);
        finalTotal = originalOrder.total - discountAmount;

        // Consome o cupom (desativa para não ser usado de novo)
        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { isActive: false }
        });
      }
    }

    // 4. Cria o novo pedido
    const newOrder = await prisma.order.create({
      data: {
        userId: req.userId,
        status: 'PENDENTE',
        total: finalTotal, // <-- Usa o total com desconto
        couponId: appliedCouponId, // <-- Vincula o cupom ao pedido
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

// RF08 - Farmacêutico lista TODOS os pedidos
exports.getAllOrders = async (req, res) => {
  try {
    // Verifica se o usuário logado é realmente um farmacêutico
    if (req.userRole !== 'FARMACEUTICO') {
      return res.status(403).json({ error: 'Acesso negado. Apenas farmacêuticos.' });
    }

    const orders = await prisma.order.findMany({
      include: { 
        items: true,
        user: { select: { name: true, email: true } } // Traz o nome do cliente
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(orders);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar pedidos para o painel.' });
  }
};

// RF08 - Farmacêutico aprova ou reprova um pedido
exports.updateOrderStatus = async (req, res) => {
  try {
    if (req.userRole !== 'FARMACEUTICO') {
      return res.status(403).json({ error: 'Acesso negado.' });
    }

    const { orderId } = req.params;
    const { status } = req.body; // 'APROVADO' ou 'CANCELADO'

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status }
    });

    return res.json({ message: `Pedido atualizado para ${status}`, order: updatedOrder });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao atualizar o pedido.' });
  }
};