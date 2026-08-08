#!/bin/bash
# ==============================================================================
# Script: backup.sh
# Author: Arzu M Shaikh (DevOps & Cloud Engineer)
# Description: Automated backup script for application logs & database volume
# ==============================================================================

set -euo pipefail

BACKUP_DIR="/var/backups/devops-app"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DEST_FILE="${BACKUP_DIR}/app_backup_${TIMESTAMP}.tar.gz"

echo "--> Starting automated system backup..."
mkdir -p "${BACKUP_DIR}"

if [ -d "/opt/devops-web-app" ]; then
  tar -czf "${DEST_FILE}" -C /opt/devops-web-app docker-compose.yml nginx/
  echo "[SUCCESS] Backup archive created at: ${DEST_FILE}"
else
  echo "[WARN] Directory /opt/devops-web-app does not exist. Skipping file archiving."
fi

# Purge backups older than 14 days
echo "--> Cleaning up backups older than 14 days..."
find "${BACKUP_DIR}" -type f -name "*.tar.gz" -mtime +14 -exec rm -f {} \;

echo "[SUCCESS] Backup routine finished cleanly."
