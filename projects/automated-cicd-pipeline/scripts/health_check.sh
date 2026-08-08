#!/bin/bash
# ==============================================================================
# Script: health_check.sh
# Author: Arzu M Shaikh (DevOps & Cloud Engineer)
# Description: Automated service health check script with retries & timeout
# ==============================================================================

set -euo pipefail

TARGET_URL=${1:-"http://localhost:80/health"}
MAX_RETRIES=5
SLEEP_INTERVAL=3

echo "--> Testing endpoint health: ${TARGET_URL}"

for ((i=1; i<=MAX_RETRIES; i++)); do
  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 "${TARGET_URL}" || echo "000")

  if [ "${HTTP_STATUS}" -eq 200 ]; then
    echo "[SUCCESS] Endpoint responded with HTTP ${HTTP_STATUS} - Service Healthy!"
    exit 0
  else
    echo "[WARN] Attempt ${i}/${MAX_RETRIES}: Received HTTP ${HTTP_STATUS}. Retrying in ${SLEEP_INTERVAL}s..."
    sleep "${SLEEP_INTERVAL}"
  fi
done

echo "[ERROR] Health check failed after ${MAX_RETRIES} attempts!"
exit 1
