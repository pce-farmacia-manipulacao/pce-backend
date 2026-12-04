const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const authMiddleware = require('../middlewares/authMiddleware'); // <-- Importa o segurança

// Aplica o middleware para proteger a rota
router.use(authMiddleware); 

// Rota: GET /api/orders/history
router.get('/history', orderController.getHistory);
router.post('/:orderId/repeat', orderController.repeatOrder);

module.exports = router;