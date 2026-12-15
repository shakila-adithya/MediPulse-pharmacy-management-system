resource "azurerm_network_interface" "medipulse" {
  name                = "nic-medipulse"
  location            = var.location
  resource_group_name = azurerm_resource_group.devops.name

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.medipulse.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.medipulse.id
  }

  tags = {
    Project   = "MediPulse"
    ManagedBy = "Terraform"
  }
}
