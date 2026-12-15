terraform {
  backend "azurerm" {
    resource_group_name  = "rg-terraform-state"
    storage_account_name = "stmedipulsetfstate"
    container_name       = "tfstate"
    key                  = "medipulse.tfstate"

    use_azuread_auth = true
    use_cli          = true
  }
}
