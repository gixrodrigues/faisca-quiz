# Multi-stage build para Back4App Containers
# Stage 1: Builder - instala dependências e builda o client
FROM node:20-alpine AS builder

WORKDIR /app

# Copia package.json raiz e workspaces
COPY package.json package-lock.json* ./
COPY server/package.json server/
COPY client/package.json client/

# Instala tudo (inclui devDependencies para build do Vite)
RUN npm ci --workspaces --include-workspace-root

# Copia código fonte
COPY server/ server/
COPY client/ client/

# Build do client (gera client/dist)
RUN npm run build --workspace client

# Stage 2: Runtime - imagem leve só com o necessário para rodar
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001

# Copia package.json raiz e workspaces
COPY package.json package-lock.json* ./
COPY server/package.json server/
COPY client/package.json client/

# Instala APENAS dependências de produção
RUN npm ci --workspaces --include-workspace-root --omit=dev

# Copia código do server e build do client do stage anterior
COPY --from=builder /app/server/src ./server/src
COPY --from=builder /app/server/data ./server/data
COPY --from=builder /app/client/dist ./client/dist

# Usuário não-root para segurança
USER node

EXPOSE 3001

CMD ["node", "server/src/index.js"]