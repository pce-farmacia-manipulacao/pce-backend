const prisma = require('../config/prisma');

// RF05 - Listar cupons válidos
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        expiresAt: {
          gt: new Date() // Só traz cupons que ainda não expiraram
        }
      }
    });

    return res.json(coupons);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao buscar cupons.' });
  }
};