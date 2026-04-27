# TS Blog

A full-stack personal life blog built with TypeScript, React, Express, and MongoDB.

It supports writing posts, photo posts, search, categories, likes, comments, and automatic weather snapshots for Auckland, New Zealand by default.

## Tech Stack

- `client/`: React + TypeScript + Vite, served by Nginx in Docker
- `server/`: Express + TypeScript + Mongoose
- `mongo`: MongoDB for posts, comments, likes, and weather snapshots
- Weather source: Open-Meteo, no API key required

## Run With Docker

```bash
docker compose up --build
```

Then open:

- Blog: http://localhost:8080
- API: http://localhost:5000
- MongoDB: `localhost:27017`

Docker Compose starts three services:

- `client`: production frontend on port `8080`
- `server`: API on port `5000`
- `mongo`: database with persistent volume `mongo_data`

## Local Development

Install dependencies:

```bash
cd client
npm install

cd ../server
npm install
```

Start MongoDB locally or set `MONGO_URI`.

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend:

```bash
cd client
npm run dev
```

Open http://localhost:5173.

## Environment

Copy `.env.example` and adjust values as needed.

```bash
PORT=5000
MONGO_URI=mongodb://localhost:27017/blog
CLIENT_ORIGIN=http://localhost:5173
WEATHER_LOCATION_NAME=Auckland, New Zealand
WEATHER_LATITUDE=-36.8485
WEATHER_LONGITUDE=174.7633
```

For Docker, these values are already wired in `docker-compose.yml`.

## AWS Deployment Notes

The simplest path is an EC2 instance with Docker installed:

1. Clone the GitHub repo on the EC2 instance.
2. Run `docker compose up -d --build`.
3. Point a domain to the EC2 public IP.
4. Put Nginx, Caddy, or an AWS Load Balancer in front for HTTPS.
5. For production durability, consider moving MongoDB to MongoDB Atlas or Amazon DocumentDB instead of keeping it on the EC2 disk.

## Useful Commands

```bash
# Rebuild and start everything
docker compose up --build

# Run in background
docker compose up -d --build

# View logs
docker compose logs -f

# Stop services
docker compose down
```
