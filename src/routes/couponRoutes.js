const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const authMiddleware = require('../middlewares/authMiddleware');

// Protegido: só usuários logados podem ver cupons
router.use(authMiddleware);

router.get('/', couponController.getCoupons);

module.exports = router;