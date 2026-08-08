variable "vpc_id" { type = string }
variable "public_subnet_id" { type = string }
variable "iam_instance_profile" { type = string }
variable "instance_type" { type = string; default = "t3.micro" }
variable "key_name" { type = string; default = "arzu-devops-key" }
variable "environment" { type = string; default = "production" }
