# API de Busca de Empregos - CONEXÃO DE TALENTOS

Esta é uma API para uma plataforma de busca de empregos, onde os usuários podem se cadastrar, criar vagas, se candidatar a elas e gerenciar suas informações.

## Pré-requisitos

Antes de começar, certifique-se de que você tem o seguinte instalado:

- Node.js
- MongoDB Atlas (ou uma instância local do MongoDB)

## Instalação

1. Clone o repositório:
   - git clone https://github.com/seuusuario/nome-do-repositorio.git
   - cd nome-do-repositorio

2.Instale as dependências:
  - abra um terminal na raiz do projeto
  - npm i
  - npm audit fix(caso apareça algum erro)
  - abra outro terminal na pasta mobile
  - npm i
  - npm audit fix(caso apareça algum erro)

3.Crie um arquivo .env na raiz do projeto e adicione as variáveis necessárias:
  - MONGODB_URI="sua_string_de_conexao_mongodb"
  - JWT_SECRET="sua_chave_secreta"
  - PORT=5000
  - LINK_SECRET="sua_chave"
  - SERVER_URL=http://192.168.xxx.xxx:5000
  
4.Executando a API
  - no terminal que está na raiz do projeto: npm run dev
  - no terminal que está na pasta mobile: npx expo start
