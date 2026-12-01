const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

// RF01 - Cadastro de usuário
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, lgpdConsent } = req.body;

    // Verifica se o usuário já existe
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(400).json({ error: 'E-mail já cadastrado.' });
    }

    // Criptografa a senha
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Cria o usuário no banco
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'CLIENTE', // Padrão é cliente
        lgpdConsent: lgpdConsent || false
      }
    });

    // Remove a senha do retorno da API
    user.password = undefined;

    return res.status(201).json({ message: 'Usuário criado com sucesso!', user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao cadastrar usuário.' });
  }
};

// RF01 - Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Busca o usuário
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    // Compara a senha enviada com a senha criptografada do banco
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    }

    // Gera o Token JWT (expira em 1 dia)
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Remove a senha do retorno da API
    user.password = undefined;

    return res.json({ message: 'Login realizado com sucesso!', user, token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erro ao realizar login.' });
  }
};