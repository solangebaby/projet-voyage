# 1. Base Node
FROM node:20-alpine

WORKDIR /app

# 2. Copier les deps + node_modules déjà prêts
COPY package.json package-lock.json ./
COPY node_modules ./node_modules

# 3. Copier le code source
COPY . .

# 4. Port Vite/React
EXPOSE 5173

# 5. Lancer en dev. Si c'est build prod on change la CMD
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]