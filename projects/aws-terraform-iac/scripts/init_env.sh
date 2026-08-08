#!/bin/bash
# ==============================================================================
# Script: init_env.sh
# Author: Arzu M Shaikh (DevOps & Cloud Engineer)
# Description: Automated Terraform initialization and environment bootstrap script
# ==============================================================================

set -euo pipefail

echo "======================================================================"
echo "[TERRAFORM] Initializing Infrastructure as Code workspace..."
echo "======================================================================"

# Step 1: Check Terraform CLI installation
if ! command -v terraform &> /dev/null; then
    echo "[ERROR] Terraform CLI is not installed. Please install Terraform >= 1.5.0"
    exit 1
fi

echo "[CHECK] Terraform version: $(terraform version | head -n 1)"

# Step 2: Format HCL files recursively
echo "[FMT] Formatting Terraform code..."
terraform fmt -recursive

# Step 3: Initialize workspace modules & providers
echo "[INIT] Running terraform init..."
terraform init

# Step 4: Validate Terraform configuration
echo "[VALIDATE] Validating Terraform syntax..."
terraform validate

echo "======================================================================"
echo "[READY] Terraform workspace initialization successful!"
echo "Next step: Run 'terraform plan' to inspect changes before deployment."
echo "======================================================================"
