require('dotenv').config();
const express = require('express');
const cors = require('cors');

// IMPORTAÇÕES DAS ROTAS
const authRoutes = require('./routes/authRoutes');
const orderRoutes = require('./routes/orderRoutes'); // <-- ESTA LINHA ESTAVA FALTANDO

const app = express();

app.use(cors());
app.use(express.json());

// USO DAS ROTAS
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes); // <-- ESTA LINHA VOCÊ JÁ TINHA COLOCADO

app.get('/', (req, res) => {
  res.json({ message: 'API da Homeofórmula rodando com sucesso!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});