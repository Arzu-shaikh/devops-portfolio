# Security Group for EC2 Instance
resource "aws_security_group" "web_sg" {
  name        = "${var.environment}-web-sg"
  description = "Security group for DevOps Web Server (HTTP, HTTPS, SSH)"
  vpc_id      = var.vpc_id

  # Inbound HTTP
  ingress {
    description = "Allow HTTP access from anywhere"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Inbound HTTPS
  ingress {
    description = "Allow HTTPS access from anywhere"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Inbound SSH
  ingress {
    description = "Allow SSH administration"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # Recommendation: restrict to trusted IP range
  }

  # Outbound All Traffic
  egress {
    description = "Allow all outbound internet traffic"
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name = "${var.environment}-web-sg"
  }
}

# Fetch latest Ubuntu 22.04 LTS AMI
data "aws_ami" "ubuntu" {
  most_recent = true
  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }
  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
  owners = ["099720109477"] # Canonical
}

# EC2 Instance Creation with User Data Bootstrap Script
resource "aws_instance" "web_server" {
  ami                  = data.aws_ami.ubuntu.id
  instance_type        = var.instance_type
  subnet_id            = var.public_subnet_id
  vpc_security_group_ids = [aws_security_group.web_sg.id]
  iam_instance_profile = var.iam_instance_profile
  key_name             = var.key_name

  user_data = <<-EOF
              #!/bin/bash
              set -ex
              apt-get update -y
              apt-get install -y docker.io docker-compose curl git
              systemctl start docker
              systemctl enable docker
              usermod -aG docker ubuntu
              echo "[BOOTSTRAP] EC2 DevOps node successfully initialized!" > /var/log/bootstrap.log
              EOF

  tags = {
    Name = "${var.environment}-devops-web-ec2"
  }
}
