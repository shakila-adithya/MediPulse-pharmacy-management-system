resource "azurerm_network_security_rule" "allow_ssh" {
  name                       = "Allow-SSH"
  priority                   = 100
  direction                  = "Inbound"
  access                     = "Allow"
  protocol                   = "Tcp"
  source_port_range          = "*"
  destination_port_range     = "22"
  source_address_prefix      = var.ssh_allowed_cidr
  destination_address_prefix = "*"

  resource_group_name         = azurerm_resource_group.devops.name
  network_security_group_name = azurerm_network_security_group.medipulse.name
}
