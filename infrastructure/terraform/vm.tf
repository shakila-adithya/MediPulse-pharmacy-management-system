resource "azurerm_linux_virtual_machine" "medipulse" {
  name                = "vm-medipulse"
  resource_group_name = azurerm_resource_group.devops.name
  location            = var.location
  size                = "Standard_B2als_v2"

  admin_username                  = "azureuser"
  disable_password_authentication = true

  network_interface_ids = [
    azurerm_network_interface.medipulse.id
  ]

  admin_ssh_key {
    username   = "azureuser"
    public_key = file(pathexpand("~/.ssh/medipulse_azure.pub"))
  }

  os_disk {
    name                 = "disk-medipulse-os"
    caching              = "ReadWrite"
    storage_account_type = "StandardSSD_LRS"
    disk_size_gb         = 30
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "ubuntu-24_04-lts"
    sku       = "server"
    version   = "24.04.202612030"
  }

  tags = {
    Project     = "MediPulse"
    Environment = "Learning"
    ManagedBy   = "Terraform"
  }
}
