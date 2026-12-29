# MediPulse

Ever gone from pharmacy to pharmacy looking for one medicine? We built MediPulse to fix that.

Search for a medicine, see which pharmacies have it and what it costs, then reserve it and pick it up.

## What you can do

- **Customers** can search, compare prices, reserve a medicine, and get an alert when something is back in stock.
- **Pharmacies** can update their stock and prices, and handle reservations.
- **Admins** can approve pharmacies, and manage users and the medicine list.

## What we used

- **App:** React, Node.js, Express, PostgreSQL
- **DevOps:** Docker, Jenkins, Terraform, Ansible, Azure

When we push code to `feature/frontend-docker`, Jenkins tests it, builds the Docker images and updates the live site.

## Run it yourself

You only need Git and Docker.

```bash
git clone -b feature/frontend-docker https://github.com/shakila-adithya/MediPulse-pharmacy-management-system.git
cd MediPulse-pharmacy-management-system
cp .env.docker.example .env
```

Open `.env`, replace the two `REPLACE_WITH...` values with your own letters and numbers, then run:

```bash
docker compose up -d --build
```
