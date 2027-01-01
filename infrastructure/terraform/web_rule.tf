resource "azurerm_network_security_rule" "allow_web" {
  name                       = "Allow-MediPulse-Web"
  priority                   = 110
  direction                  = "Inbound"
  access                     = "Allow"
  protocol                   = "Tcp"
  source_port_range          = "*"
  destination_port_range     = "8080"
  source_address_prefix      = "*"
  destination_address_prefix = "*"

  resource_group_name         = azurerm_resource_group.devops.name
  network_security_group_name = azurerm_network_security_group.medipulse.name
}
