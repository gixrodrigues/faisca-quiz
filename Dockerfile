# Dockerfile para Zeabur - Mapara Quiz
FROM node:20-alpine

WORKDIR /app

# Copiar package.json e package-lock.json
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Instalar dependências
RUN npm ci --workspaces --include-workspace-root

# Copiar código fonte
COPY . .

# Build do client
RUN npm run build --workspace client

# Expor porta
EXPOSE 3001

# Comando de inicialização
CMD ["npm", "run", "start"]