variable "account_id" {
  description = "Cloudflare account ID. Set as TF_VAR_account_id; never committed (Constitution VI)."
  type        = string
}

variable "worker_id" {
  description = "Import ID part for the existing Worker. Only needed for the one-time import (infra/README.md, step 3)."
  type        = string
  default     = "ai-delivery-playbook"
}
