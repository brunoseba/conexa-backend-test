#!/bin/bash

# ==============================================
# SCRIPT DE DEPLOY PARA PRODUCCIÓN
# ==============================================

set -e  # Exit on error

echo "🚀 Iniciando deploy de Conexa Movies API..."

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Funciones helper
log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

log_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

log_error() {
    echo -e "${RED}❌ $1${NC}"
}

ENV_FILE="${1:-.env.prod}"
COMPOSE_FILE="docker-compose.prod.yml"

if [ ! -f "$ENV_FILE" ]; then
    log_error "Archivo de entorno $ENV_FILE no encontrado!"
    log_info "Copia env.production.example a $ENV_FILE y configura las variables"
    exit 1
fi

log_info "Cargando variables de entorno desde $ENV_FILE"
export $(cat $ENV_FILE | xargs)

if [ -z "$DB_PASSWORD" ] || [ -z "$JWT_SECRET" ]; then
    log_error "Variables críticas faltantes: DB_PASSWORD y JWT_SECRET son obligatorias"
    exit 1
fi

log_info "Verificando prerequisitos..."

if ! command -v docker &> /dev/null; then
    log_error "Docker no está instalado"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    log_error "Docker Compose no está instalado"
    exit 1
fi

log_success "Prerequisitos verificados"

log_info "Construyendo imágenes Docker..."
docker-compose -f $COMPOSE_FILE build --no-cache

log_success "Imágenes construidas exitosamente"

if docker ps | grep -q "conexa-postgres"; then
    log_info "Creando backup de base de datos..."
    mkdir -p ./backups
    docker exec conexa-postgres pg_dump -U $DB_USER $DB_NAME > "./backups/backup_$(date +%Y%m%d_%H%M%S).sql"
    log_success "Backup creado"
fi

log_info "Iniciando servicios..."
docker-compose -f $COMPOSE_FILE up -d

log_info "Esperando a que PostgreSQL esté listo..."
timeout 60s bash -c 'until docker exec conexa-postgres pg_isready -U $DB_USER; do sleep 2; done'

log_info "Ejecutando migraciones de base de datos..."
docker-compose -f $COMPOSE_FILE exec api npm run migration:run

log_info "Verificando health de la aplicación..."
sleep 10

for i in {1..10}; do
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        log_success "Aplicación funcionando correctamente!"
        break
    fi
    
    if [ $i -eq 10 ]; then
        log_error "Health check falló después de 10 intentos"
        log_info "Mostrando logs..."
        docker-compose -f $COMPOSE_FILE logs api --tail=50
        exit 1
    fi
    
    log_warning "Intento $i/10 - Esperando a que la aplicación esté lista..."
    sleep 5
done

log_success "🎉 Deploy completado exitosamente!"
echo ""
log_info "📊 Estado de los servicios:"
docker-compose -f $COMPOSE_FILE ps

echo ""
log_info "🔗 URLs disponibles:"
echo "  • API: http://localhost:3000"
echo "  • Health Check: http://localhost:3000/health"
echo ""

log_info "📋 Comandos útiles:"
echo "  • Ver logs: docker-compose -f $COMPOSE_FILE logs -f"
echo "  • Parar servicios: docker-compose -f $COMPOSE_FILE down"
echo "  • Reiniciar: docker-compose -f $COMPOSE_FILE restart"
echo ""

log_success "Deploy finalizado! 🚀"
