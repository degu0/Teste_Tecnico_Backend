# API de Carteira Digital Simplificada

![Status](https://img.shields.io/badge/status-concluído-brightgreen)

## 📝 Descrição

API RESTful desenvolvida como parte do Teste Técnico para a vaga de Desenvolvedor Backend[cite: 1]. [cite_start]A aplicação simula um sistema de pagamentos simplificado, permitindo que usuários se cadastrem, mantenham um saldo, realizem transferências entre si e consultem seu histórico de transações[cite: 21, 22].

O projeto foi construído seguindo os princípios de uma API RESTful, com foco em segurança, manutenibilidade e boas práticas de desenvolvimento[cite: 16, 19].

---

## 💻 Tecnologias Utilizadas

A stack escolhida para este projeto foi selecionada visando performance, segurança e uma excelente experiência de desenvolvimento:

-   **Linguagem:** **TypeScript** [cite: 66]
-   **Framework:** **Fastify** (Para alta performance e baixo overhead) [cite: 66]
-   **Banco de Dados:** **SQLite** (Para simplicidade e configuração local rápida)
-   **Query Builder:** **Knex.js** (Para interagir com o banco de dados de forma segura e flexível) [cite: 66]
-   **Validação de Dados:** **Zod** (Para validação de schemas de forma declarativa e segura) [cite: 91]
-   **Autenticação:** **JSON Web Tokens (JWT)** (Para proteger rotas e gerenciar sessões de usuários) [cite: 83]
-   **Segurança:** **Bcrypt** (Para hashing e armazenamento seguro de senhas) [cite: 46, 72]

---

## ✨ Funcionalidades e Endpoints

A API expõe os seguintes endpoints:

### Autenticação
-   `POST /users`: Cria um novo usuário no sistema com um saldo inicial de R$ 100,00[cite: 39, 48].
-   `POST /login`: Autentica um usuário com email e senha, retornando um token JWT[cite: 82].

### Operações (Rotas Protegidas)
-   `POST /transfers`: Permite que um usuário autenticado envie dinheiro para outro usuário[cite: 49].
-   `GET /history`: Retorna o histórico de transações (enviadas e recebidas) do usuário autenticado[cite: 56, 57].

---

## 🚀 Como Executar o Projeto

Siga os passos abaixo para executar a aplicação em seu ambiente local.

### Pré-requisitos
Antes de começar, certifique-se de ter as seguintes ferramentas instaladas:
-   [**Node.js**](https://nodejs.org/en/) (versão 20 ou superior) [cite: 106]
-   [**Git**](https://git-scm.com/)

### Passo a Passo

1.  **Clone o repositório:**
    ```bash
    git clone [https://github.com/degu0/Teste_Tecnico_Backend.git](https://github.com/degu0/Teste_Tecnico_Backend.git)
    cd Teste_Tecnico_Backend
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Execute as migrations do banco de dados:**
    Este comando irá criar as tabelas necessárias no banco de dados SQLite.
    ```bash
    npx knex migrate:latest
    ```

4.  **Inicie a aplicação:**
    ```bash
    npm run dev
    ```

A API estará disponível em `http://localhost:3000`. Agora você pode usar um cliente de API como o Insomnia ou Postman para testar os endpoints! 🚀
