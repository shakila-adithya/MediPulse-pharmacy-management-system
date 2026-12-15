output "public_ip_address" {
  description = "MediPulse public IP address"
  value       = azurerm_public_ip.medipulse.ip_address
}

output "private_ip_address" {
  description = "MediPulse private IP address"
  value       = azurerm_network_interface.medipulse.private_ip_address
}
