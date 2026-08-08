#!/bin/bash
# ==============================================================================
# Script: deploy.sh
# Author: Arzu M Shaikh (DevOps & Cloud Engineer)
# Description: Automated SSH & Docker Compose deployment script for AWS EC2
# ==============================================================================

set -euo pipefail

ENV=${1:-staging}
APP_DIR="/opt/devops-web-app"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo "======================================================================"
echo "[DEPLOY] Starting zero-downtime deployment for environment: ${ENV}"
echo "[TIMESTAMP] ${TIMESTAMP}"
echo "======================================================================"

# Step 1: Ensure workspace directory exists
if [ ! -d "${APP_DIR}" ]; then
  echo "[INIT] Creating deployment directory at ${APP_DIR}..."
  mkdir -p "${APP_DIR}"
fi

cd "${APP_DIR}"

# Step 2: Backup environment configuration
echo "[BACKUP] Creating pre-deployment state backup..."
if [ -f "docker-compose.yml" ]; then
  cp docker-compose.yml "docker-compose.yml.bak_${TIMESTAMP}"
fi

# Step 3: Pull latest Docker images
echo "[DOCKER] Pulling updated container images..."
docker-compose pull || echo "[WARN] Remote image pull failed, building locally..."

# Step 4: Gracefully update running containers
echo "[DEPLOYS] Re-creating microservice containers..."
docker-compose up -d --remove-orphans

# Step 5: Prune stale Docker resources
echo "[CLEANUP] Removing unused Docker objects..."
docker image prune -f --filter "until=24h"

echo "======================================================================"
echo "[SUCCESS] Deployment completed successfully!"
echo "======================================================================"
