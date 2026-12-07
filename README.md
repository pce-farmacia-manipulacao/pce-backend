# PCE - Backend API (Homeofórmula)

API RESTful desenvolvida em Node.js e Express para o sistema de autoatendimento da Homeofórmula Farmácia & Laboratório.

## 🛠️ Tecnologias Utilizadas
- **Node.js** com **Express**
- **Prisma ORM** (v6)
- **PostgreSQL** (hospedado no Neon)
- **JWT** (Autenticação) e **Bcrypt** (Criptografia de senhas)

## ⚙️ Como rodar o projeto localmente

1. Clone o repositório:
   `git clone https://github.com/pce-farmacia-manipulacao/pce-backend.git`
2. Instale as dependências:
   `npm install`
3. Configure o arquivo `.env` na raiz do projeto (use o `.env.example` como base):
   ```env
   PORT=3000
   DATABASE_URL="sua_url_do_neon_aqui"
   JWT_SECRET=sua_chave_secreta
   ```
4. Rode as migrações do banco:
   `npx prisma migrate dev`
5. Popule o banco com dados de teste:
   `node seed.js`
6. Inicie o servidor:
   `npm run dev`

## 🛣️ Principais Rotas da API

### Autenticação
- `POST /api/auth/register` - Cadastro de usuário (Cliente ou Farmacêutico)
- `POST /api/auth/login` - Login e geração de Token JWT

### Pedidos
- `GET /api/orders/history` - Histórico de compras do cliente (Protegido)
- `POST /api/orders/:orderId/repeat` - Repetição de pedido com validação de receita (Protegido)
- `GET /api/orders/all` - Listar todos os pedidos (Apenas Farmacêutico)
- `PATCH /api/orders/:orderId/status` - Atualizar status do pedido (Apenas Farmacêutico)

### Cupons
- `GET /api/coupons` - Listar cupons ativos (Protegido)