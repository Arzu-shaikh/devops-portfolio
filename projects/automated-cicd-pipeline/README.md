# Automated CI/CD Pipeline & Web Server Deployment

![DevOps](https://img.shields.io/badge/DevOps-AWS%20%7C%20Docker%20%7C%20Jenkins-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Status](https://img.shields.io/badge/Deployment-Automated-brightgreen)

An end-to-end continuous integration and continuous deployment (CI/CD) pipeline automating the build, security check, test, and deployment phases for a containerized multi-tier web application onto AWS EC2 instances running Ubuntu Linux.

---

## 🏗️ Architecture Overview

```
+------------------+         +--------------------+         +-----------------------+
|  Developer Push  | ------->|   GitHub Webhook   | ------->|   Jenkins Pipeline    |
|   (Git / GitHub) |         | (Automated Trigger)|         | (Build, Lint, Docker) |
+------------------+         +--------------------+         +-----------------------+
                                                                        |
                                                                        v
+------------------+         +--------------------+         +-----------------------+
|  Live Endpoints  |<--------| AWS EC2 (Ubuntu)   |<--------|  Docker Container Registry |
|  HTTP / Health   |         | Docker Compose     |         |  (Container Security) |
+------------------+         +--------------------+         +-----------------------+
```

---

## 🛠️ Tech Stack & Skills Demonstrated

* **Cloud Platform**: AWS EC2 (Ubuntu 22.04 LTS), VPC Security Groups
* **CI/CD Automation**: Jenkins (Declarative Pipeline), GitHub Webhooks
* **Containerization**: Docker, Docker Compose, Multi-stage Dockerfiles
* **Web Server & Reverse Proxy**: Nginx (Custom Gzip, SSL Headers, Load Balancing)
* **Scripting & Automation**: Bash Shell Scripting (`deploy.sh`, `health_check.sh`, `backup.sh`)
* **Monitoring & Health**: Automated HTTP status polling with auto-retry mechanisms

---

## 🚀 Pipeline Workflow Steps

1. **GitHub Trigger**: Webhook triggers Jenkins build automatically upon code push to the `main` branch.
2. **Lint & Code Audit**: Jenkins verifies shell script syntax and project configuration files.
3. **Container Build**: Multi-stage Docker build produces lightweight Nginx and microservice container images.
4. **Vulnerability Scan**: Automated security scan verifies container layers prior to deployment.
5. **Zero-Downtime Deployment**: Executed via Docker Compose on AWS EC2, updating running containers without downtime.
6. **Post-Deploy Health Check**: `health_check.sh` polls the Nginx `/health` endpoint to confirm successful rollout.

---

## 📁 Repository Structure

```
.
├── Jenkinsfile              # Declarative CI/CD pipeline definition
├── docker-compose.yml       # Multi-service stack (Nginx, Node API, Redis)
├── Dockerfile               # Production multi-stage Nginx container build
├── nginx/
│   ├── nginx.conf           # Global Nginx performance & logging configuration
│   └── conf.d/default.conf  # Server block, security headers, & reverse proxy rules
├── scripts/
│   ├── deploy.sh            # Zero-downtime deployment script
│   ├── health_check.sh      # Service health verifier script
│   └── backup.sh            # Automated log & config backup routine
└── src/                     # Web application source files
```

---

## ⚙️ Setup & Deployment Guide

### Prerequisites
* AWS EC2 instance running Ubuntu 22.04 LTS
* Docker (`v24.0+`) and Docker Compose (`v2.20+`) installed on EC2
* Jenkins server configured with GitHub Integration plugin & SSH Credentials

### Local Execution / Manual Deployment
```bash
# 1. Clone repository
git clone https://github.com/Arzu-Shaikh/devops-portfolio.git
cd devops-portfolio/projects/automated-cicd-pipeline

# 2. Make automation scripts executable
chmod +x scripts/*.sh

# 3. Deploy local stack using Docker Compose
docker-compose up -d --build

# 4. Verify deployment health
./scripts/health_check.sh http://localhost:80/health
```

---

## 👤 Author

**Arzu M Shaikh**  
DevOps & Cloud Engineer | Pune, Maharashtra  
* **Email**: arzushaikh070@gmail.com  
* **GitHub**: [github.com/Arzu-Shaikh](https://github.com/Arzu-Shaikh)  
