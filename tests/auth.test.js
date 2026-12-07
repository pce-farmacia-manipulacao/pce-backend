const request = require('supertest');
const app = require('../src/server');
const prisma = require('../src/config/prisma'); // Importa o prisma para fechar depois

// Aumenta o tempo limite do Jest para 30 segundos (para o Neon acordar)
jest.setTimeout(30000); 

describe('Testes de Autenticação (RF01)', () => {
  it('Deve retornar erro 401 ao tentar logar com senha incorreta', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'luiz@teste.com',
        password: 'senha_errada'
      });
    
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error');
  });

  it('Deve gerar um token JWT ao logar com credenciais válidas', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'luiz@teste.com',
        password: 'senha123'
      });
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });
});

// Fecha a conexão com o banco após os testes terminarem
afterAll(async () => {
  await prisma.$disconnect();
});