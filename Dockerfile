# ==============================================================================
# ETAPA 1: BUILDER (Instalación de dependencias y compilación de la app)
# ==============================================================================
FROM node:22-alpine AS builder

# Instalar herramientas para la construcción
RUN apk add --no-cache libc6-compat

# Establece el directorio de trabajo
WORKDIR /app

# Copia los archivos de configuración y manifiesto de dependencias
COPY package.json package-lock.json ./

# Instala todas las dependencias
RUN npm install

# Copia el código fuente completo
COPY . .

# Genera la construcción optimizada de Next.js
# Esto crea la carpeta ./.next
RUN npm run build

# ==============================================================================
# ETAPA 2: RUNNER (Imagen de producción ligera)
# ==============================================================================
FROM node:22-alpine AS runner

# Instalar herramientas necesarias para Next.js en producción
RUN apk add --no-cache libc6-compat

# Establece el directorio de trabajo
WORKDIR /app

# 1. Configura el modo de producción
ENV NODE_ENV production
ENV PORT 3000

# 2. Copia los archivos necesarios desde la etapa 'builder'
# .next contiene el código compilado
COPY --from=builder /app/.next ./.next
# node_modules solo con dependencias de producción
COPY --from=builder /app/node_modules /app/node_modules
# Archivos de configuración (para next start) y archivos estáticos (public)
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/public ./public
# Copia el código fuente restante (API routes, lib, etc.)
COPY . .

# 3. Permite la ejecución del usuario no-root
RUN chown -R node:node /app
USER node

# 4. Expone el puerto por defecto de Next.js
EXPOSE 3000

# 5. Comando para iniciar la aplicación en modo producción
CMD ["npm", "start"]