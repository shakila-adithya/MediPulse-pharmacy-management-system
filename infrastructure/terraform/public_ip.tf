resource "azurerm_public_ip" "medipulse" {
  name                 = "pip-medipulse"
  location             = var.location
  resource_group_name  = azurerm_resource_group.devops.name
  allocation_method    = "Static"
  sku                  = "Standard"
  ddos_protection_mode = "Disabled"

  tags = {
    Project   = "MediPulse"
    ManagedBy = "Terraform"
  }
}
