resource "azurerm_resource_group" "devops" {
  name     = "rg-devops-lab"
  location = "southeastasia"

  tags = {
    Project     = "MediPulse"
    Environment = "Learning"
    ManagedBy   = "Terraform"
  }
}
