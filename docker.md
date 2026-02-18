# 🐳 Guia de Configuração do Banco de Dados com Docker

Este guia explica como configurar e rodar o banco de dados PostgreSQL necessário para o projeto utilizando Docker Compose.

## 📄 Arquivo `docker-compose.yml`

Um arquivo `docker-compose.yml` já foi criado na raiz do projeto com a seguinte configuração:

```yaml
version: "3.8"

services:
  postgres:
    image: postgres:15-alpine
    container_name: salon_postgres
    restart: always
    environment:
      POSTGRES_USER: postgres # Usuário do banco (deve bater com DATABASE_URL no .env)
      POSTGRES_PASSWORD: password # Senha do banco (deve bater com DATABASE_URL no .env)
      POSTGRES_DB: salon_booking # Nome do banco de dados
    ports:
      - "5432:5432" # Mapeia porta 5432 do container para 5432 do seu PC
    volumes:
      - postgres_data:/var/lib/postgresql/data # Garante que os dados persistam mesmo reiniciando

  adminer: # Interface gráfica opcional para ver o banco
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      - postgres
```

## 🛠️ Entendendo as Variáveis

As variáveis definidas no `docker-compose.yml` devem corresponder à sua string de conexão no arquivo `.env`.

No `.env`:

```ini
DATABASE_URL=postgresql://postgres:password@localhost:5432/salon_booking
```

- **postgres**: É o `POSTGRES_USER`
- **password**: É o `POSTGRES_PASSWORD`
- **localhost**: Endereço da máquina local
- **5432**: Porta definida em `ports`
- **salon_booking**: É o `POSTGRES_DB`

## 🚀 Como Rodar

Siga estes passos para iniciar o banco de dados:

1.  **Instale o Docker Desktop**:
    Se ainda não tiver, baixe e instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/). Certifique-se de que ele está rodando.

2.  **Inicie os Containers**:
    Abra o terminal na pasta raiz do projeto e execute:

    ```bash
    docker-compose up -d
    ```

    _A flag `-d` roda em "detached mode" (background)._

3.  **Verifique se está rodando**:

    ```bash
    docker-compose ps
    ```

    Você deve ver o status "Up" para o serviço `postgres`.

4.  **Crie as Tabelas (Migrate)**:
    Agora que o banco está vazio porem rodando, execute o comando do projeto para criar as tabelas:

    ```bash
    pnpm db:push
    ```

5.  **Popule o Banco (Seed)**:
    Adicione dados iniciais de teste:
    ```bash
    pnpm db:seed
    ```

## 🔍 Gerenciando o Banco

- **Parar o banco**:

  ```bash
  docker-compose down -v // -v remove os volumes
  ```

- **Interface Visual (Adminer)**:
  Acesse `http://localhost:8080` no navegador.
  - **Sistema**: PostgreSQL
  - **Servidor**: `postgres` (se estiver dentro do docker) ou `host.docker.internal`
  - **Usuário**: `postgres`
  - **Senha**: `password`
  - **Banco de dados**: `salon_booking`
