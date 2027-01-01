variable "location" {
  description = "Azure region for MediPulse resources"
  type        = string
  default     = "eastasia"
}
variable "ssh_allowed_cidr" {
  description = "Authorized public IP range for SSH access"
  type        = string
}
