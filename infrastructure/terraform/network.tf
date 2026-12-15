resource "azurerm_virtual_network" "medipulse" {
  name                = "vnet-medipulse"
  location            = var.location
  resource_group_name = azurerm_resource_group.devops.name
  address_space       = ["10.0.0.0/16"]

  tags = {
    Project   = "MediPulse"
    ManagedBy = "Terraform"
  }
}

resource "azurerm_subnet" "medipulse" {
  name                 = "subnet-medipulse"
  resource_group_name  = azurerm_resource_group.devops.name
  virtual_network_name = azurerm_virtual_network.medipulse.name
  address_prefixes     = ["10.0.1.0/24"]
}
