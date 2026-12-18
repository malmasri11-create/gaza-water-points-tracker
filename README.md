# Gaza Water Points Tracker (منصة تتبع نقاط المياه في غزة)

A lightweight, mobile-first cloud web application that helps residents in Gaza locate water distribution points, check truck arrival schedules, and view real-time availability (`متاح` / `قريباً` / `نفد`).

## Live Demo
- **Public URL (HTTPS):** https://gaza-water-points-tracker.onrender.com

## Key Features
- **Lightweight UI:** Optimized for weak internet connections and mobile devices.
- **REST API:** Full CRUD operations (`GET`, `POST`, `PUT`, `DELETE`).
- **Sample Data:** Pre-loaded with 50 realistic water distribution points across Gaza.
- **Security:** HTTPS enabled by default, security headers via `helmet`, and Bearer Token authentication protecting write operations (`POST`, `PUT`, `DELETE`).

## API Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/water-points` | Public | List all water points (supports `?area=` and `?status=` filters) |
| `GET` | `/api/water-points/:id` | Public | Get details of a specific water point |
| `POST` | `/api/water-points` | Admin only | Add a new water point (requires `Authorization: Bearer <TOKEN>`) |
| `PUT` | `/api/water-points/:id` | Admin only | Update water point status or schedule (requires `Authorization: Bearer <TOKEN>`) |
| `DELETE` | `/api/water-points/:id` | Admin only | Delete a water point (requires `Authorization: Bearer <TOKEN>`) |

## How to Run Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/malmasri11-create/gaza-water-points-tracker.git](https://github.com/malmasri11-create/gaza-water-points-tracker.git)
   cd gaza-water-points-tracker
