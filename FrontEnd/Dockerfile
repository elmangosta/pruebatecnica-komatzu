# Stage 1: Build Angular application
FROM node:24-alpine AS build
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
RUN npm ci

# Copiar código fuente y compilar
COPY . .
RUN npm run build:prod

# Stage 2: Serve con Nginx y proxy hacia el Backend
FROM nginx:alpine
WORKDIR /usr/share/nginx/html

# Copiar artefactos de compilación de Angular
COPY --from=build /app/dist/komatzu-frontend/browser ./

# Copiar configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto 4200 (cumple con requisito de frontend disponible en 4200)
EXPOSE 4200

CMD ["nginx", "-g", "daemon off;"]
