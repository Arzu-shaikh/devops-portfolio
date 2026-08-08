// Initialize Lucide Icons
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }
  initCodeViewer();
  initPipelineSimulator();
  initTopologyExplorer();
  initTerminalSimulator();
  initModal();
});

// Source Code Dictionary for Code Viewer Tabs
const CODE_FILES = {
  jenkinsfile: {
    path: 'projects/automated-cicd-pipeline/Jenkinsfile',
    code: `pipeline {
    agent any
    environment {
        DOCKER_IMAGE   = 'arzushaikh/devops-web-app'
        IMAGE_TAG      = "\${BUILD_NUMBER}"
        STAGING_SERVER = 'ubuntu@ec2-devops-staging.aws.internal'
    }
    stages {
        stage('Checkout Source') { steps { checkout scm } }
        stage('Code Verification & Linter') {
            steps {
                sh 'bash -n projects/automated-cicd-pipeline/scripts/deploy.sh'
                sh 'bash -n projects/automated-cicd-pipeline/scripts/health_check.sh'
            }
        }
        stage('Build Docker Image') {
            steps {
                sh "docker build -t \${DOCKER_IMAGE}:\${IMAGE_TAG} ."
            }
        }
        stage('Deploy to AWS EC2 Staging') {
            steps {
                sh 'docker-compose down || true'
                sh 'docker-compose up -d --build'
            }
        }
        stage('Automated Health Check') {
            steps {
                sh 'bash scripts/health_check.sh http://localhost:80/health'
            }
        }
    }
}`
  },
  compose: {
    path: 'projects/automated-cicd-pipeline/docker-compose.yml',
    code: `version: '3.8'

services:
  web:
    build: .
    container_name: nginx-web-server
    restart: always
    ports:
      - "80:80"
    depends_on:
      - api

  api:
    image: node:20-alpine
    container_name: backend-api-service
    environment:
      - REDIS_HOST=cache
    depends_on:
      - cache

  cache:
    image: redis:7-alpine
    container_name: redis-cache-service`
  },
  nginx: {
    path: 'projects/automated-cicd-pipeline/nginx/conf.d/default.conf',
    code: `server {
    listen 80;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /health {
        default_type application/json;
        return 200 '{"status":"UP","server":"Nginx-Ubuntu-EC2"}';
    }

    location /api/ {
        proxy_pass http://backend-api-service:3000/;
    }
}`
  },
  deploy: {
    path: 'projects/automated-cicd-pipeline/scripts/deploy.sh',
    code: `#!/bin/bash
set -euo pipefail

APP_DIR="/opt/devops-web-app"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

echo "[DEPLOY] Executing zero-downtime release..."
cd "\${APP_DIR}"

docker-compose pull || true
docker-compose up -d --remove-orphans
docker image prune -f

echo "[SUCCESS] EC2 Nginx microservices updated!"`
  },
  'tf-main': {
    path: 'projects/aws-terraform-iac/main.tf',
    code: `module "vpc" {
  source      = "./modules/vpc"
  vpc_cidr    = var.vpc_cidr
  environment = var.environment
}

module "iam" {
  source      = "./modules/iam"
  environment = var.environment
}

module "s3" {
  source      = "./modules/s3"
  environment = var.environment
}

module "ec2" {
  source               = "./modules/ec2"
  vpc_id               = module.vpc.vpc_id
  public_subnet_id     = module.vpc.public_subnet_ids[0]
  iam_instance_profile = module.iam.instance_profile_name
  instance_type        = var.instance_type
}`
  },
  'tf-vpc': {
    path: 'projects/aws-terraform-iac/modules/vpc/main.tf',
    code: `resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  tags = { Name = "\${var.environment}-vpc" }
}

resource "aws_internet_gateway" "gw" {
  vpc_id = aws_vpc.main.id
}

resource "aws_subnet" "public_1" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.1.0/24"
  map_public_ip_on_launch = true
}`
  },
  'tf-iam': {
    path: 'projects/aws-terraform-iac/modules/iam/main.tf',
    code: `resource "aws_iam_role" "ec2_role" {
  name = "\${var.environment}-ec2-iam-role"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = { Service = "ec2.amazonaws.com" }
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ssm_policy" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}`
  }
};

// 1. Code Viewer Logic
function initCodeViewer() {
  const tabs = document.querySelectorAll('.code-tab');
  const codeDisplay = document.getElementById('codeDisplay');
  const filePathBadge = document.getElementById('currentFilePath');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const fileKey = tab.getAttribute('data-file');
      if (CODE_FILES[fileKey]) {
        codeDisplay.textContent = CODE_FILES[fileKey].code;
        filePathBadge.textContent = CODE_FILES[fileKey].path;
      }
    });
  });

  // Default display
  codeDisplay.textContent = CODE_FILES['jenkinsfile'].code;
}

function switchCodeTab(project) {
  const viewer = document.getElementById('codeViewer');
  viewer.scrollIntoView({ behavior: 'smooth' });

  if (project === 'p1') {
    document.querySelector('.code-tab[data-file="jenkinsfile"]').click();
  } else {
    document.querySelector('.code-tab[data-file="tf-main"]').click();
  }
}

// 2. CI/CD Pipeline Simulator
let isSimRunning = false;

function initPipelineSimulator() {
  const btnRun = document.getElementById('btnRunPipeline');
  const btnReset = document.getElementById('btnResetPipeline');

  btnRun.addEventListener('click', runPipelineSimulation);
  btnReset.addEventListener('click', resetPipeline);
}

async function runPipelineSimulation() {
  if (isSimRunning) return;
  isSimRunning = true;

  const globalStatus = document.getElementById('pipelineGlobalStatus');
  const logsContainer = document.getElementById('consoleLogs');

  resetPipelineStages();
  logsContainer.innerHTML = '';
  globalStatus.textContent = 'Status: Pipeline Execution in Progress...';
  globalStatus.style.color = '#38bdf8';

  const stages = [
    {
      id: 'stage-1',
      title: 'Checkout & Webhook',
      logs: [
        '[HOOK] GitHub Webhook received payload commit 8a9d12e by @Arzu-Shaikh',
        '[GIT] Cloning repository https://github.com/Arzu-Shaikh/devops-portfolio.git',
        '[GIT] Checked out revision 8a9d12e (origin/main)'
      ]
    },
    {
      id: 'stage-2',
      title: 'Lint & Security Audit',
      logs: [
        '[LINT] Executing ShellCheck on scripts/deploy.sh...',
        '[SECURITY] Running Trivy vulnerability scan on base Docker images...',
        '[PASS] 0 Critical vulnerabilities detected in image layers.'
      ]
    },
    {
      id: 'stage-3',
      title: 'Build Docker Image',
      logs: [
        '[DOCKER] Building image arzushaikh/devops-web-app:24',
        '[DOCKER] Step 1/5: FROM nginx:1.25-alpine',
        '[DOCKER] Step 2/5: COPY nginx.conf /etc/nginx/',
        '[DOCKER] Step 3/5: COPY src /usr/share/nginx/html',
        '[DOCKER] Successfully tagged image: arzushaikh/devops-web-app:latest'
      ]
    },
    {
      id: 'stage-4',
      title: 'Deploy to AWS EC2',
      logs: [
        '[SSH] Establishing SSH session to ubuntu@ec2-13-127-44-12.ap-south-1.compute.amazonaws.com',
        '[DEPLOY] Executing docker-compose up -d --build...',
        '[DEPLOY] Recreated container: nginx-web-server (running on port 80)',
        '[DEPLOY] Recreated container: backend-api-service (running on port 3000)'
      ]
    },
    {
      id: 'stage-5',
      title: 'Automated Health Check',
      logs: [
        '[CHECK] Executing HTTP GET http://localhost:80/health',
        '[CHECK] Received HTTP 200 OK - {"status":"UP","server":"Nginx-Ubuntu-EC2"}',
        '[SUCCESS] Continuous Deployment pipeline completed successfully in 8.4s!'
      ]
    }
  ];

  for (let stage of stages) {
    const el = document.getElementById(stage.id);
    el.classList.add('active');
    const badge = el.querySelector('.step-badge');
    badge.textContent = 'Running...';
    badge.style.color = '#38bdf8';

    for (let log of stage.logs) {
      appendLog(log);
      await sleep(400);
    }

    el.classList.remove('active');
    el.classList.add('success');
    badge.textContent = 'Passed';
    badge.style.color = '#10b981';
  }

  globalStatus.textContent = 'Status: Build #24 Success!';
  globalStatus.style.color = '#10b981';
  isSimRunning = false;
}

function appendLog(msg) {
  const logsContainer = document.getElementById('consoleLogs');
  const div = document.createElement('div');
  div.className = 'log-line';

  if (msg.includes('[SUCCESS]') || msg.includes('[PASS]')) div.className += ' success';
  else if (msg.includes('[HOOK]') || msg.includes('[DOCKER]')) div.className += ' info';
  else if (msg.includes('[SSH]') || msg.includes('[DEPLOY]')) div.className += ' muted';

  div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logsContainer.appendChild(div);
  logsContainer.scrollTop = logsContainer.scrollHeight;
}

function resetPipeline() {
  resetPipelineStages();
  const logsContainer = document.getElementById('consoleLogs');
  logsContainer.innerHTML = '<div class="log-line text-muted">[INFO] Ready. Click "Trigger GitHub Webhook & Run Pipeline" to test automated deployment flow.</div>';
  const globalStatus = document.getElementById('pipelineGlobalStatus');
  globalStatus.textContent = 'Status: Ready to trigger build';
  globalStatus.style.color = '#94a3b8';
  isSimRunning = false;
}

function resetPipelineStages() {
  const steps = document.querySelectorAll('.stage-step');
  steps.forEach(step => {
    step.classList.remove('active', 'success');
    const badge = step.querySelector('.step-badge');
    badge.textContent = 'Pending';
    badge.style.color = '#64748b';
  });
}

function clearSimConsole() {
  document.getElementById('consoleLogs').innerHTML = '';
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 3. AWS Topology Inspector
const NODE_INFO = {
  ec2: {
    title: 'AWS EC2 Instance (Web Server)',
    type: 'aws_instance.web_server',
    desc: 'Ubuntu 22.04 LTS compute node hosting Nginx reverse proxy & Docker Compose environment.',
    code: `resource "aws_instance" "web_server" {
  ami                  = "ami-099720109477" # Ubuntu 22.04 LTS
  instance_type        = "t3.micro"
  subnet_id            = module.vpc.public_subnet_ids[0]
  user_data            = file("scripts/user_data.sh")
}`
  },
  igw: {
    title: 'AWS Internet Gateway (IGW)',
    type: 'aws_internet_gateway.gw',
    desc: 'Connects the custom VPC public subnets to the public internet.',
    code: `resource "aws_internet_gateway" "gw" {
  vpc_id = aws_vpc.main.id
  tags   = { Name = "production-igw" }
}`
  },
  db: {
    title: 'Internal Microservices Node',
    type: 'docker_compose_services',
    desc: 'Backend Node API and Redis Cache isolated within bridge network.',
    code: `services:
  api:
    image: node:20-alpine
  cache:
    image: redis:7-alpine`
  },
  s3: {
    title: 'AWS S3 Data Storage Bucket',
    type: 'aws_s3_bucket.app_storage',
    desc: 'Secure object storage bucket equipped with AES256 server-side encryption & versioning.',
    code: `resource "aws_s3_bucket" "app_storage" {
  bucket = "arzu-devops-app-data-prod"
}
resource "aws_s3_bucket_server_side_encryption_configuration" "encrypt" {
  rule { apply_server_side_encryption_by_default { sse_algorithm = "AES256" } }
}`
  },
  iam: {
    title: 'IAM Roles & SSM Profile',
    type: 'aws_iam_role.ec2_role',
    desc: 'Least-privilege security identity allowing EC2 instance to read S3 and receive SSM management.',
    code: `resource "aws_iam_role" "ec2_role" {
  name = "production-ec2-iam-role"
}
resource "aws_iam_role_policy_attachment" "ssm" {
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}`
  }
};

function initTopologyExplorer() {
  inspectNode('ec2');
}

function inspectNode(nodeKey) {
  const info = NODE_INFO[nodeKey];
  if (!info) return;

  document.getElementById('inspectTitle').textContent = info.title;
  document.getElementById('inspectType').textContent = info.type;
  document.getElementById('inspectDesc').textContent = info.desc;
  document.getElementById('inspectCode').textContent = info.code;
}

function scrollToTopology() {
  document.getElementById('topology').scrollIntoView({ behavior: 'smooth' });
}

// 4. Interactive DevOps Shell CLI
function initTerminalSimulator() {
  const termInput = document.getElementById('termInput');

  termInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const cmd = termInput.value.trim();
      if (cmd) {
        processCommand(cmd);
        termInput.value = '';
      }
    }
  });
}

function processCommand(cmd) {
  const history = document.getElementById('termHistory');
  const cmdLower = cmd.toLowerCase().trim();

  // Print prompt command
  const inputLine = document.createElement('div');
  inputLine.innerHTML = `<span class="term-prompt">arzu@devops:~$</span> <span>${escapeHtml(cmd)}</span>`;
  history.appendChild(inputLine);

  const responseLine = document.createElement('div');
  responseLine.style.marginBottom = '12px';

  switch (cmdLower) {
    case 'help':
      responseLine.innerHTML = `
Available Commands:<br>
  <span class="cmd-highlight">help</span>           - Show this help menu<br>
  <span class="cmd-highlight">cat resume</span>     - Display professional summary & contact info<br>
  <span class="cmd-highlight">docker ps</span>      - View running microservices container state<br>
  <span class="cmd-highlight">kubectl get pods</span>- View Kubernetes pod status<br>
  <span class="cmd-highlight">terraform plan</span>  - Inspect IaC infrastructure changes<br>
  <span class="cmd-highlight">aws s3 ls</span>       - List AWS S3 bucket resources<br>
  <span class="cmd-highlight">jenkins status</span>  - Check Jenkins build pipeline engine<br>
  <span class="cmd-highlight">clear</span>           - Clear terminal output
      `;
      break;

    case 'cat resume':
    case 'cat resume.txt':
      responseLine.innerHTML = `
<strong>ARZU M SHAIKH</strong> | DevOps & Cloud Engineer (Pune, MH)<br>
Email: arzushaikh070@gmail.com | Phone: +91 7755995136<br>
GitHub: github.com/Arzu-Shaikh<br>
Skills: AWS, Docker, Kubernetes, Jenkins, Terraform, Python, Bash, Nginx, Linux.
      `;
      break;

    case 'docker ps':
      responseLine.innerHTML = `
CONTAINER ID   IMAGE                        COMMAND                  STATUS         PORTS<br>
a1b2c3d4e5f6   nginx:1.25-alpine            "nginx -g 'daemon off"   Up 14 hours    0.0.0.0:80->80/tcp<br>
f6e5d4c3b2a1   node:20-alpine               "node server.js"         Up 14 hours    3000/tcp<br>
9876543210ab   redis:7-alpine               "redis-server"           Up 14 hours    6379/tcp
      `;
      responseLine.style.color = '#10b981';
      break;

    case 'kubectl get pods':
      responseLine.innerHTML = `
NAME                                READY   STATUS    RESTARTS   AGE<br>
web-app-deployment-7f89b9d4-x2p1    1/1     Running   0          2d<br>
backend-api-deployment-5c46e1-9km2  1/1     Running   0          2d<br>
redis-master-0                      1/1     Running   0          5d
      `;
      responseLine.style.color = '#38bdf8';
      break;

    case 'terraform plan':
      responseLine.innerHTML = `
Terraform used the selected providers to generate the following execution plan:<br>
  + aws_vpc.main (10.0.0.0/16)<br>
  + aws_subnet.public_1 (10.0.1.0/24)<br>
  + aws_instance.web_server (t3.micro)<br>
  + aws_s3_bucket.app_storage (AES256 Encrypted)<br><br>
Plan: 6 to add, 0 to change, 0 to destroy.
      `;
      responseLine.style.color = '#eab308';
      break;

    case 'aws s3 ls':
      responseLine.innerHTML = `
2026-08-08 10:30:00 arzu-devops-app-data-a8f21e<br>
2026-08-08 10:30:05 arzu-devops-tfstate-bucket
      `;
      break;

    case 'jenkins status':
      responseLine.innerHTML = `
Jenkins Engine v2.440 | Status: Active (Running)<br>
Pipeline: Automated-CICD-Pipeline-Build-#24 [SUCCESS]<br>
Trigger: GitHub Webhook (Push Event)
      `;
      responseLine.style.color = '#a855f7';
      break;

    case 'clear':
      history.innerHTML = '';
      return;

    default:
      responseLine.innerHTML = `bash: command not found: ${escapeHtml(cmd)}. Type <span class="cmd-highlight">help</span> for assistance.`;
      responseLine.style.color = '#ef4444';
  }

  history.appendChild(responseLine);

  const termBody = document.getElementById('termBody');
  termBody.scrollTop = termBody.scrollHeight;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 5. Resume Modal & Quick Copy
function initModal() {
  const modal = document.getElementById('resumeModal');
  const btnOpen = document.getElementById('btnResumeModal');
  const btnClose = document.getElementById('btnCloseModal');

  if (btnOpen) btnOpen.addEventListener('click', () => modal.classList.add('active'));
  if (btnClose) btnClose.addEventListener('click', () => modal.classList.remove('active'));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
  });
}

function copyContact() {
  const info = "Arzu M Shaikh | DevOps & Cloud Engineer | Pune, Maharashtra | +91 7755995136 | arzushaikh070@gmail.com | github.com/Arzu-Shaikh";
  navigator.clipboard.writeText(info).then(() => {
    const copyText = document.getElementById('copyText');
    const old = copyText.innerText;
    copyText.innerText = "Copied to Clipboard!";
    copyText.style.color = "#10b981";
    setTimeout(() => {
      copyText.innerText = old;
      copyText.style.color = "";
    }, 2000);
  });
}
