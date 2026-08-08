# Arzu M Shaikh - DevOps & Cloud Engineering Portfolio

![DevOps](https://img.shields.io/badge/DevOps-AWS%20%7C%20Docker%20%7C%20Kubernetes%20%7C%20Terraform%20%7C%20Jenkins-blue)
![Engineer](https://img.shields.io/badge/Engineer-DevOps%20%26%20Cloud-brightgreen)
![Location](https://img.shields.io/badge/Location-Pune%2C%20Maharashtra-orange)

Welcome to the central repository and interactive portfolio website of **Arzu M Shaikh** — DevOps & Cloud Engineer graduate (2026 Batch, E&TC Engineering) with hands-on internship experience in AWS Infrastructure management, CI/CD automation pipelines, Containerization, and Infrastructure as Code.

---

## 🌟 Interactive Portfolio Features

This repository includes a standalone, high-performance visual Web Application showcasing:
1. **Interactive Jenkins CI/CD Pipeline Simulator**: Trigger simulated builds and observe step-by-step console logs and stage animations (Checkout -> Lint -> Docker Build -> Deploy EC2 -> Health Check).
2. **AWS Terraform Topology Explorer**: Clickable multi-AZ architecture map inspecting associated HCL module code (`VPC`, `EC2`, `S3`, `IAM`).
3. **DevOps Terminal / CLI Simulator**: Interactive shell executing commands like `docker ps`, `kubectl get pods`, `terraform plan`, `aws s3 ls`, `jenkins status`, `cat resume`.
4. **Code Inspector**: Live tabbed viewer to inspect full production files for both technical projects directly in the browser.
5. **Printable Resume Generator**: One-click resume modal with print/PDF export support.

---

## 📁 Repository Structure & Projects

```
.
├── index.html                   # Interactive Portfolio Web Application
├── styles.css                   # Glassmorphism & Cyber-Dark Design System
├── app.js                       # Interactive simulators & terminal logic
├── README.md                    # Main Repository Overview
│
└── projects/
    ├── automated-cicd-pipeline/  # Project 1: Docker, Jenkins, Nginx, AWS EC2
    │   ├── Jenkinsfile          # Declarative pipeline with 5 build/test/deploy stages
    │   ├── docker-compose.yml   # Multi-tier microservices (Nginx, Node API, Redis)
    │   ├── Dockerfile           # Multi-stage Nginx build
    │   ├── nginx/               # Nginx reverse proxy & health endpoint configs
    │   ├── scripts/             # deploy.sh, health_check.sh, backup.sh
    │   └── README.md            # Detailed project documentation
    │
    └── aws-terraform-iac/       # Project 2: Terraform IaC, AWS VPC, EC2, S3, IAM
        ├── main.tf              # Module orchestration
        ├── providers.tf         # AWS Provider & S3 backend state config
        ├── variables.tf         # Input variable definitions
        ├── outputs.tf           # Exported stack outputs
        ├── modules/             # Reusable HCL modules (vpc, ec2, iam, s3)
        ├── scripts/             # init_env.sh initialization & validation script
        └── README.md            # Detailed project documentation
```

---

## 🚀 Quick Start & How to Push to GitHub

### 1. View Portfolio Locally
Open `index.html` in any browser or launch a local HTTP server:
```bash
npx serve .
# Or open index.html directly in your browser
```

### 2. Push Repository to your GitHub Account (`github.com/Arzu-Shaikh`)
All local files have been committed to Git. To sync with your remote GitHub repository:

```bash
# 1. Create a new repository named 'devops-portfolio' on github.com/Arzu-Shaikh
# 2. Run the following commands in your terminal:
git remote add origin https://github.com/Arzu-Shaikh/devops-portfolio.git
git branch -M main
git push -u origin main
```

---

## 👤 Contact Information

* **Name**: Arzu M Shaikh
* **Role**: DevOps & Cloud Engineer
* **Location**: Pune, Maharashtra, India
* **Phone**: [+91 7755995136](tel:+917755995136)
* **Email**: [arzushaikh070@gmail.com](mailto:arzushaikh070@gmail.com)
* **GitHub**: [github.com/Arzu-Shaikh](https://github.com/Arzu-Shaikh)
