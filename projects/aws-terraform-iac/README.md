# Cloud Infrastructure Provisioning via Infrastructure as Code (Terraform & AWS)

![Terraform](https://img.shields.io/badge/IaC-Terraform%20v1.5+-purple)
![AWS](https://img.shields.io/badge/Cloud-AWS-orange)
![Security](https://img.shields.io/badge/Security-IAM%20Least--Privilege-green)

A modular, production-ready Infrastructure as Code (IaC) repository built using **HashiCorp Terraform** to provision a highly available, secure AWS cloud environment (VPC, Subnets, Internet Gateway, EC2 instance, S3 Bucket, and IAM Roles).

---

## 🏛️ Infrastructure Architecture Blueprint

```
+-------------------------------------------------------------------------------+
|  AWS Cloud (Region: ap-south-1)                                              |
|                                                                               |
|  +-------------------------------------------------------------------------+  |
|  |  Custom VPC (10.0.0.0/16)                                              |  |
|  |  +-------------------------+       +---------------------------------+  |  |
|  |  | Public Subnet (AZ-a)    |       | Public Subnet (AZ-b)            |  |  |
|  |  |  [EC2 Ubuntu Node]      |       |  [Internet Gateway (IGW)]       |  |  |
|  |  |   - Docker & Compose    |       +---------------------------------+  |  |
|  |  |   - Security Group      |                                            |  |
|  |  +-------------------------+       +---------------------------------+  |  |
|  |                                    | Private Subnet (10.0.10.0/24)   |  |  |
|  |                                    |  [Internal Application Logic]   |  |  |
|  |                                    +---------------------------------+  |  |
|  +-------------------------------------------------------------------------+  |
|                                                                               |
|  +-----------------------------------+   +---------------------------------+  |
|  |  IAM Least-Privilege Role & SSM   |   | S3 Bucket (Encrypted & Versioned)|  |
|  +-----------------------------------+   +---------------------------------+  |
+-------------------------------------------------------------------------------+
```

---

## 🎯 Features & Architectural Best Practices

* **Modular Architecture**: Clean separation into `vpc`, `ec2`, `iam`, and `s3` modules for reusability.
* **Network Segmentation**: Public subnets mapped to Internet Gateway across Multiple Availability Zones (Multi-AZ) with dedicated private subnets.
* **Security Hardening**:
  * IAM roles enforcing least-privilege principles (SSM Managed Core + scoped S3 policy).
  * Inbound security groups restricted strictly to essential ports (80, 443, 22).
  * S3 Bucket equipped with mandatory AES256 server-side encryption, versioning, and public access blocks.
* **Automated Bootstrapping**: EC2 instance initialized automatically via shell `user_data` script installing Docker, Docker Compose, and dependencies.
* **Zero Configuration Drift**: Imperative changes replaced by idempotent declarative HCL manifests.

---

## 📁 Repository Structure

```
.
├── main.tf                 # Root Terraform manifest defining module orchestration
├── providers.tf            # Provider definitions (AWS, Random) & S3 state configuration
├── variables.tf            # Global input variables (region, CIDR, instance types)
├── outputs.tf              # Exported stack outputs (VPC ID, EC2 Public IP, S3 Bucket)
├── terraform.tfvars.example# Template configuration file for deployment overrides
├── modules/
│   ├── vpc/                # Network module (VPC, Subnets, IGW, Route Tables)
│   ├── ec2/                # Compute module (Security Group, AMI lookup, EC2)
│   ├── iam/                # Security module (IAM Roles, Instance Profiles, Policies)
│   └── s3/                 # Storage module (Encrypted S3 bucket, Versioning, Access blocks)
└── scripts/
    └── init_env.sh         # Shell script for workspace formatting and validation
```

---

## 🚀 How to Deploy

### Step 1: Clone Repository & Prerequisites
Ensure Terraform `v1.5+` and AWS CLI are configured with valid IAM credentials.

```bash
git clone https://github.com/Arzu-Shaikh/devops-portfolio.git
cd devops-portfolio/projects/aws-terraform-iac
```

### Step 2: Initialize Terraform Environment
```bash
chmod +x scripts/init_env.sh
./scripts/init_env.sh
```

### Step 3: Review Execution Plan
```bash
terraform plan -out=tfplan
```

### Step 4: Apply Infrastructure Provisions
```bash
terraform apply tfplan
```

### Step 5: Clean Up / Destroy Provisions
```bash
terraform destroy -auto-approve
```

---

## 👤 Author

**Arzu M Shaikh**  
DevOps & Cloud Engineer | Pune, Maharashtra  
* **Email**: arzushaikh070@gmail.com  
* **GitHub**: [github.com/Arzu-Shaikh](https://github.com/Arzu-Shaikh)  
