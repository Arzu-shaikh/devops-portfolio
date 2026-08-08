# ==============================================================================
# Main Infrastructure Blueprint
# Author: Arzu M Shaikh (DevOps & Cloud Engineer)
# ==============================================================================

# 1. Custom VPC & Networking Module
module "vpc" {
  source      = "./modules/vpc"
  vpc_cidr    = var.vpc_cidr
  environment = var.environment
}

# 2. IAM Roles & Least-Privilege Policies Module
module "iam" {
  source      = "./modules/iam"
  environment = var.environment
}

# 3. Secure S3 Bucket Module
module "s3" {
  source      = "./modules/s3"
  environment = var.environment
}

# 4. EC2 Compute & Security Groups Module
module "ec2" {
  source           = "./modules/ec2"
  vpc_id           = module.vpc.vpc_id
  public_subnet_id = module.vpc.public_subnet_ids[0]
  iam_instance_profile = module.iam.instance_profile_name
  instance_type    = var.instance_type
  key_name         = var.key_name
  environment      = var.environment
}
