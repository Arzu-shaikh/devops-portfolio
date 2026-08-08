// Antigravity Design & Interactive Web Application Engine
// Author: Arzu M Shaikh

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }

  initAmbientCanvas();
  init3DTilt();
  initSkillsFilter();
  initCodeInspector();
  initPipelineSimulator();
  initTopologyExplorer();
  initTerminal();
  initModal();
});

// 1. Ambient Background Particle Canvas
function initAmbientCanvas() {
  const canvas = document.getElementById('ambientCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const count = Math.min(Math.floor(width / 25), 45);

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      color: Math.random() > 0.5 ? 'rgba(56, 189, 248, ' : 'rgba(168, 85, 247, '
    });
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < count; i++) {
      let p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color + '0.4)';
      ctx.fill();

      for (let j = i + 1; j < count; j++) {
        let p2 = particles[j];
        let dx = p.x - p2.x;
        let dy = p.y - p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.15 * (1 - dist / 130)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(render);
  }
  render();
}

// 2. Interactive 3D Spatial Tilt Card
function init3DTilt() {
  const tiltCard = document.getElementById('tiltCard');
  if (!tiltCard) return;

  const wrapper = tiltCard.parentElement;

  wrapper.addEventListener('mousemove', (e) => {
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const rotateX = (-y / rect.height) * 20;
    const rotateY = (x / rect.width) * 20;

    tiltCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  });

  wrapper.addEventListener('mouseleave', () => {
    tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
  });
}

// 3. Filterable Skills Matrix
function initSkillsFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// 4. Code Inspector Dictionary & Logic
const CODE_FILES = {
  jenkinsfile: {
    path: 'projects/automated-cicd-pipeline/Jenkinsfile',
    code: `pipeline {
    agent any

    environment {
        DOCKER_IMAGE     = 'arzushaikh/devops-web-app'
        IMAGE_TAG        = "\${BUILD_NUMBER}"
        CONTAINER_NAME   = 'web-app-container'
        STAGING_SERVER   = 'ubuntu@ec2-devops-staging.aws.internal'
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
                sh "docker build -t \${DOCKER_IMAGE}:\${IMAGE_TAG} -t \${DOCKER_IMAGE}:latest ."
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

resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}`
  },
  'tf-s3': {
    path: 'projects/aws-terraform-iac/modules/s3/main.tf',
    code: `resource "aws_s3_bucket" "app_storage" {
  bucket        = "arzu-devops-app-data-prod"
  force_destroy = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "encrypt" {
  bucket = aws_s3_bucket.app_storage.id
  rule { apply_server_side_encryption_by_default { sse_algorithm = "AES256" } }
}

resource "aws_s3_bucket_versioning" "versioning" {
  bucket = aws_s3_bucket.app_storage.id
  versioning_configuration { status = "Enabled" }
}`
  }
};

function initCodeInspector() {
  const tabBtns = document.querySelectorAll('.code-tab-btn');
  const codeArea = document.getElementById('codeArea');
  const activePathTag = document.getElementById('activePathTag');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const fileKey = btn.getAttribute('data-file');
      if (CODE_FILES[fileKey]) {
        codeArea.textContent = CODE_FILES[fileKey].code;
        activePathTag.textContent = CODE_FILES[fileKey].path;
      }
    });
  });

  if (CODE_FILES['jenkinsfile']) {
    codeArea.textContent = CODE_FILES['jenkinsfile'].code;
  }
}

function switchCodeTab(fileKey) {
  const inspector = document.getElementById('codeInspector');
  if (inspector) inspector.scrollIntoView({ behavior: 'smooth' });

  const targetTab = document.querySelector(`.code-tab-btn[data-file="${fileKey}"]`);
  if (targetTab) targetTab.click();
}

// 5. CI/CD Pipeline Simulator
let isSimulating = false;

function initPipelineSimulator() {
  const btnRun = document.getElementById('btnRunSim');
  const btnReset = document.getElementById('btnResetSim');

  if (btnRun) btnRun.addEventListener('click', runPipelineSimulation);
  if (btnReset) btnReset.addEventListener('click', resetPipelineSim);
}

async function runPipelineSimulation() {
  if (isSimulating) return;
  isSimulating = true;

  const simStatus = document.getElementById('simStatus');
  const logStream = document.getElementById('logStream');

  resetStageCards();
  logStream.innerHTML = '';
  simStatus.textContent = 'Status: Jenkins Pipeline Execution in Progress...';
  simStatus.style.color = '#38bdf8';

  const stages = [
    {
      id: 'sim-stage-1',
      title: 'Checkout & Webhook',
      logs: [
        '[HOOK] GitHub Webhook received commit 8a9d12e by @Arzu-Shaikh',
        '[GIT] Cloning repository https://github.com/Arzu-Shaikh/devops-portfolio.git',
        '[GIT] Switched to branch main (Head revision: 8a9d12e)'
      ]
    },
    {
      id: 'sim-stage-2',
      title: 'Code Audit & Security',
      logs: [
        '[AUDIT] Checking shell scripts syntax with bash -n...',
        '[SECURITY] Executing Trivy container vulnerability scanner...',
        '[PASS] 0 Vulnerabilities found in alpine/nginx layers.'
      ]
    },
    {
      id: 'sim-stage-3',
      title: 'Build Docker Image',
      logs: [
        '[DOCKER] Building multi-stage Nginx container image...',
        '[DOCKER] Tagged image: arzushaikh/devops-web-app:24',
        '[DOCKER] Pushed to local registry successfully.'
      ]
    },
    {
      id: 'sim-stage-4',
      title: 'Deploy to AWS EC2',
      logs: [
        '[SSH] Connected to EC2 Ubuntu node via SSH',
        '[DEPLOY] Executing docker-compose up -d --build...',
        '[DEPLOY] Container nginx-web-server running on port 80 [OK]'
      ]
    },
    {
      id: 'sim-stage-5',
      title: 'Automated Health Check',
      logs: [
        '[CHECK] Polling http://localhost:80/health...',
        '[CHECK] Received HTTP 200 OK - {"status":"UP","server":"Nginx-Ubuntu-EC2"}',
        '[SUCCESS] Jenkins Build #24 Completed Successfully in 7.8s!'
      ]
    }
  ];

  for (let stage of stages) {
    const card = document.getElementById(stage.id);
    if (!card) continue;

    card.classList.add('active');
    const badge = card.querySelector('.stage-state');
    if (badge) {
      badge.textContent = 'Running...';
      badge.style.color = '#38bdf8';
    }

    for (let log of stage.logs) {
      appendStreamLog(log);
      await delay(450);
    }

    card.classList.remove('active');
    card.classList.add('success');
    if (badge) {
      badge.textContent = 'Passed';
      badge.style.color = '#10b981';
    }
  }

  simStatus.textContent = 'Status: Build #24 Success!';
  simStatus.style.color = '#10b981';
  isSimulating = false;
}

function appendStreamLog(msg) {
  const logStream = document.getElementById('logStream');
  if (!logStream) return;

  const div = document.createElement('div');
  div.className = 'log-row';

  if (msg.includes('[SUCCESS]') || msg.includes('[PASS]')) div.className += ' success';
  else if (msg.includes('[HOOK]') || msg.includes('[DOCKER]')) div.className += ' info';
  else if (msg.includes('[SSH]') || msg.includes('[DEPLOY]')) div.className += ' muted';

  div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logStream.appendChild(div);
  logStream.scrollTop = logStream.scrollHeight;
}

function resetPipelineSim() {
  resetStageCards();
  const logStream = document.getElementById('logStream');
  if (logStream) {
    logStream.innerHTML = '<div class="log-row muted">[INFO] Click "Trigger GitHub Webhook & Execute Pipeline" to run automated release process.</div>';
  }
  const simStatus = document.getElementById('simStatus');
  if (simStatus) {
    simStatus.textContent = 'Status: Ready to trigger build';
    simStatus.style.color = '#94a3b8';
  }
  isSimulating = false;
}

function resetStageCards() {
  const cards = document.querySelectorAll('.sim-stage-card');
  cards.forEach(card => {
    card.classList.remove('active', 'success');
    const badge = card.querySelector('.stage-state');
    if (badge) {
      badge.textContent = 'Pending';
      badge.style.color = '#64748b';
    }
  });
}

function clearSimLogs() {
  const logStream = document.getElementById('logStream');
  if (logStream) logStream.innerHTML = '';
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

// 6. AWS Cloud Topology Explorer
const CLOUD_NODES = {
  ec2: {
    title: 'AWS EC2 Instance (Ubuntu Node)',
    type: 'aws_instance.web_server',
    desc: 'Ubuntu 22.04 LTS compute node hosting Nginx web proxy & Docker Compose environment.',
    code: `resource "aws_instance" "web_server" {
  ami           = "ami-099720109477"
  instance_type = "t3.micro"
  subnet_id     = module.vpc.public_subnet_ids[0]
  user_data     = file("scripts/user_data.sh")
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
  micro: {
    title: 'Backend Microservices Node',
    type: 'docker_compose_stack',
    desc: 'Backend Node API and Redis Cache isolated within internal bridge network.',
    code: `services:
  api:
    image: node:20-alpine
  cache:
    image: redis:7-alpine`
  },
  s3: {
    title: 'AWS S3 Data Bucket',
    type: 'aws_s3_bucket.app_storage',
    desc: 'Secure object storage equipped with AES256 server-side encryption & versioning.',
    code: `resource "aws_s3_bucket" "app_storage" {
  bucket = "arzu-devops-app-data-prod"
}
resource "aws_s3_bucket_server_side_encryption_configuration" "enc" {
  rule { apply_server_side_encryption_by_default { sse_algorithm = "AES256" } }
}`
  },
  iam: {
    title: 'IAM Least-Privilege Role',
    type: 'aws_iam_role.ec2_role',
    desc: 'Security policy attaching AWS SSM Core access and scoped S3 bucket read/write.',
    code: `resource "aws_iam_role" "ec2_role" {
  name = "production-ec2-iam-role"
}
resource "aws_iam_role_policy_attachment" "ssm" {
  role       = aws_iam_role.ec2_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}`
  }
};

function initTopologyExplorer() {
  inspectCloudNode('ec2');
}

function inspectCloudNode(key) {
  const data = CLOUD_NODES[key];
  if (!data) return;

  document.getElementById('cloudNodeTitle').textContent = data.title;
  document.getElementById('cloudNodeType').textContent = data.type;
  document.getElementById('cloudNodeDesc').textContent = data.desc;
  document.getElementById('cloudNodeCode').textContent = data.code;
}

// 7. DevOps CLI Shell Simulator
function initTerminal() {
  const input = document.getElementById('cliInput');
  if (!input) return;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value.trim();
      if (val) {
        execCliCommand(val);
        input.value = '';
      }
    }
  });
}

function execCliCommand(cmd) {
  const historyList = document.getElementById('termHistoryList');
  if (!historyList) return;

  const cmdLower = cmd.toLowerCase().trim();

  const promptRow = document.createElement('div');
  promptRow.innerHTML = `<span class="prompt-text">arzu@devops:~$</span> <span>${sanitize(cmd)}</span>`;
  historyList.appendChild(promptRow);

  const outRow = document.createElement('div');
  outRow.style.marginBottom = '12px';

  switch (cmdLower) {
    case 'help':
      outRow.innerHTML = `
CLI Command List:<br>
  <span class="cyan-text">help</span>           - Display available shell commands<br>
  <span class="cyan-text">cat resume</span>     - Display resume summary & contact info<br>
  <span class="cyan-text">docker ps</span>      - View active microservice container processes<br>
  <span class="cyan-text">kubectl get pods</span>- View Kubernetes pod status<br>
  <span class="cyan-text">terraform plan</span>  - View Terraform IaC resource provisions<br>
  <span class="cyan-text">aws s3 ls</span>       - List S3 buckets<br>
  <span class="cyan-text">jenkins status</span>  - Check Jenkins CI/CD pipeline engine<br>
  <span class="cyan-text">sysinfo</span>         - Display workstation system specs<br>
  <span class="cyan-text">clear</span>           - Clear terminal history
      `;
      break;

    case 'cat resume':
    case 'cat resume.txt':
      outRow.innerHTML = `
<strong>ARZU M SHAIKH</strong> | DevOps & Cloud Engineer (Pune, MH)<br>
Email: arzushaikh070@gmail.com | Phone: +91 7755995136<br>
GitHub: github.com/Arzu-Shaikh<br>
Skills: AWS, Docker, Kubernetes, Jenkins, Terraform, Python, Bash, Nginx, Linux.
      `;
      break;

    case 'docker ps':
      outRow.innerHTML = `
CONTAINER ID   IMAGE                        COMMAND                  STATUS         PORTS<br>
a1b2c3d4e5f6   nginx:1.25-alpine            "nginx -g 'daemon off"   Up 18 hours    0.0.0.0:80->80/tcp<br>
f6e5d4c3b2a1   node:20-alpine               "node server.js"         Up 18 hours    3000/tcp<br>
9876543210ab   redis:7-alpine               "redis-server"           Up 18 hours    6379/tcp
      `;
      outRow.style.color = '#10b981';
      break;

    case 'kubectl get pods':
      outRow.innerHTML = `
NAME                                READY   STATUS    RESTARTS   AGE<br>
web-app-deployment-7f89b9d4-x2p1    1/1     Running   0          2d<br>
backend-api-deployment-5c46e1-9km2  1/1     Running   0          2d<br>
redis-master-0                      1/1     Running   0          5d
      `;
      outRow.style.color = '#38bdf8';
      break;

    case 'terraform plan':
      outRow.innerHTML = `
Terraform execution plan generated:<br>
  + module.vpc.aws_vpc.main (10.0.0.0/16)<br>
  + module.ec2.aws_instance.web_server (t3.micro)<br>
  + module.s3.aws_s3_bucket.app_storage (AES256)<br><br>
Plan: 6 to add, 0 to change, 0 to destroy.
      `;
      outRow.style.color = '#eab308';
      break;

    case 'aws s3 ls':
      outRow.innerHTML = `
2026-08-08 10:30:00 arzu-devops-app-data-prod<br>
2026-08-08 10:30:05 arzu-devops-tfstate-bucket
      `;
      break;

    case 'jenkins status':
      outRow.innerHTML = `
Jenkins Engine v2.440 | Status: Active (Running)<br>
Pipeline: Automated-CICD-Pipeline-Build-#24 [SUCCESS]
      `;
      outRow.style.color = '#a855f7';
      break;

    case 'sysinfo':
    case 'uname -a':
      outRow.innerHTML = `Linux arzu-devops-workstation 6.5.0-ubuntu-generic #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`;
      break;

    case 'clear':
      historyList.innerHTML = '';
      return;

    default:
      outRow.innerHTML = `bash: command not found: ${sanitize(cmd)}. Type <span class="cyan-text">help</span> for assistance.`;
      outRow.style.color = '#ef4444';
  }

  historyList.appendChild(outRow);
  const screen = document.getElementById('termScreen');
  if (screen) screen.scrollTop = screen.scrollHeight;
}

function sanitize(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 8. Modal & Copy
function initModal() {
  const modal = document.getElementById('resumeModal');
  const btnOpen = document.getElementById('btnResumeModal');
  const btnClose = document.getElementById('btnCloseModal');

  if (btnOpen) btnOpen.addEventListener('click', () => modal.classList.add('active'));
  if (btnClose) btnClose.addEventListener('click', () => modal.classList.remove('active'));

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }
}

function copyContactInfo() {
  const text = "Arzu M Shaikh | DevOps & Cloud Engineer | Pune, Maharashtra | +91 7755995136 | arzushaikh070@gmail.com | github.com/Arzu-Shaikh";
  navigator.clipboard.writeText(text).then(() => {
    const label = document.getElementById('copyLabel');
    if (label) {
      const old = label.textContent;
      label.textContent = "Copied to Clipboard!";
      label.style.color = "#10b981";
      setTimeout(() => {
        label.textContent = old;
        label.style.color = "";
      }, 2000);
    }
  });
}
