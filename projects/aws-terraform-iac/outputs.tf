output "vpc_id" {
  description = "ID of the created custom AWS VPC"
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "List of Public Subnet IDs"
  value       = module.vpc.public_subnet_ids
}

output "ec2_public_ip" {
  description = "Public IP address of the deployed AWS EC2 instance"
  value       = module.ec2.public_ip
}

output "s3_bucket_name" {
  description = "Name of the secure S3 storage bucket"
  value       = module.s3.bucket_name
}

output "iam_role_arn" {
  description = "ARN of the IAM Role attached to EC2 instance"
  value       = module.iam.role_arn
}
