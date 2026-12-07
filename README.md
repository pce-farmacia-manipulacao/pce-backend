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
