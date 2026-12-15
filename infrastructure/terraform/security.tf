resource "azurerm_network_security_group" "medipulse" {
  name                = "nsg-medipulse"
  location            = var.location
  resource_group_name = azurerm_resource_group.devops.name

  tags = {
    Project   = "MediPulse"
    ManagedBy = "Terraform"
  }
}

resource "azurerm_subnet_network_security_group_association" "medipulse" {
  subnet_id = azurerm_subnet.medipulse.id

  network_security_group_id = azurerm_network_security_group.medipulse.id
}
