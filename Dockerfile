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
# RUN npm install
# Nota: La instalacion de mysql2 en Alpine a veces necesita opciones:
RUN npm install --unsafe-perm

# Copia el código fuente completo
COPY . .

# Genera la construcción optimizada de Next.js
RUN npm run build

# ==============================================================================
# ETAPA 2: RUNNER (Imagen de producción ligera)
# ==============================================================================
FROM node:22-alpine AS runner

# Instalar herramientas necesarias para Next.js en producción
# Asegura la compatibilidad del libc
RUN apk add --no-cache libc6-compat

# Establece el directorio de trabajo
WORKDIR /app

# 1. Configura el modo de producción
ENV NODE_ENV production
ENV PORT 3000

# 2. Copia los archivos necesarios desde la etapa 'builder'
# Copia node_modules esenciales
COPY --from=builder /app/node_modules /app/node_modules
# Copia archivos compilados (FRONTEND)
COPY --from=builder /app/.next ./.next
# Copia archivos de configuración esenciales
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/public ./public

# 🚨 CAMBIO CRÍTICO: Copia las carpetas de LÓGICA (API y LIB)
# La carpeta 'app' contiene todas tus rutas de API.
COPY --from=builder /app/app ./app
# La carpeta 'lib' contiene la lógica de MySQL.
COPY --from=builder /app/lib ./lib
# La carpeta 'hooks' y 'components' pueden ser necesarias si tienen lógica de servidor.
COPY --from=builder /app/hooks ./hooks
COPY --from=builder /app/components ./components


# 3. Permite la ejecución del usuario no-root
RUN chown -R node:node /app
USER node

# 4. Expone el puerto por defecto de Next.js
EXPOSE 3000

# 5. Comando para iniciar la aplicación en modo producción
CMD ["node", "node_modules/next/dist/bin/next", "start"]
