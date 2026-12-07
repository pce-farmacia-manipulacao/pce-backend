require('dotenv').config();
const express = require('express');
const cors = require('cors');

// IMPORTAÇÕES DAS ROTAS
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes'); 
const couponRoutes = require('./routes/couponRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// USO DAS ROTAS
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'API da Homeofórmula rodando com sucesso!' });
});

const PORT = process.env.PORT || 3000;
// Só liga o servidor se NÃO estiver rodando testes
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
  });
}

module.exports = app;