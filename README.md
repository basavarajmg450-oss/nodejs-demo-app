# 🚀 Node.js CI/CD Pipeline with GitHub Actions & Docker

![CI/CD Pipeline](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088FF?logo=github-actions&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-DockerHub-2496ED?logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

A production-ready **CI/CD pipeline** that automatically builds, tests, and deploys a Node.js Express application to Docker Hub on every push to `main`. Built entirely with **free tools**: GitHub Actions, Docker Hub free tier, and GitHub.

---

## 📋 Table of Contents

- [What This Pipeline Does](#-what-this-pipeline-does)
- [Project Structure](#-project-structure)
- [Application Endpoints](#-application-endpoints)
- [Pipeline Architecture](#-pipeline-architecture)
- [Setup Instructions](#-setup-instructions)
  - [Step 1: Fork / Clone This Repo](#step-1-fork--clone-this-repo)
  - [Step 2: Create a Docker Hub Account & Token](#step-2-create-a-docker-hub-account--token)
  - [Step 3: Add GitHub Secrets](#step-3-add-github-secrets)
  - [Step 4: Trigger the Pipeline](#step-4-trigger-the-pipeline)
- [How to Run Locally](#-how-to-run-locally)
- [Running Tests Locally](#-running-tests-locally)
- [What I Learned](#-what-i-learned)
- [Issues & Resolutions](#-issues--resolutions)

---

## ✅ What This Pipeline Does

Every time code is pushed to the `main` branch, the pipeline automatically:

1. **Checks out** the latest code
2. **Installs dependencies** using `npm ci` (clean, reproducible install)
3. **Runs all tests** using Jest across Node.js 18.x and 20.x
4. **Uploads a coverage report** as a GitHub Actions artifact
5. **Builds a Docker image** (only if ALL tests pass)
6. **Pushes the image** to Docker Hub with two tags:
   - `yourusername/nodejs-demo-app:latest`
   - `yourusername/nodejs-demo-app:sha-<short-commit-sha>`
7. **Fails the entire pipeline** if any step (test, build, or push) fails — nothing broken ever reaches Docker Hub

> ⚠️ The Docker push step only runs on direct pushes to `main`. Pull requests trigger tests only — not deployment.

---

## 📁 Project Structure

```
nodejs-demo-app/
├── .github/
│   └── workflows/
│       └── main.yml          # ← GitHub Actions CI/CD pipeline definition
├── src/
│   ├── app.js                # Express app (routes, logic)
│   └── index.js              # Server entry point (binds port)
├── tests/
│   └── app.test.js           # Jest + Supertest test suite
├── Dockerfile                # Multi-stage Docker configuration
├── .dockerignore             # Files excluded from Docker image
├── .gitignore                # Files excluded from Git
├── package.json              # Node.js project manifest
└── README.md                 # This file
```

---

## 🔌 Application Endpoints

| Method | Endpoint          | Description                          |
|--------|-------------------|--------------------------------------|
| GET    | `/`               | Welcome message + list of endpoints  |
| GET    | `/health`         | App health status + uptime           |
| GET    | `/greet/:name`    | Returns a personalised greeting      |
| POST   | `/calculate`      | Performs arithmetic (add/sub/mul/div)|

**Example `/calculate` request body:**
```json
{ "a": 10, "b": 2, "operation": "divide" }
```
**Response:**
```json
{ "a": 10, "b": 2, "operation": "divide", "result": 5 }
```

---

## 🏗️ Pipeline Architecture

```
Push to main
     │
     ▼
┌─────────────────────────────┐
│  Job 1: build-and-test       │   Runs on Node 18.x AND 20.x (matrix)
│  ─────────────────────────  │
│  1. Checkout code            │
│  2. Setup Node.js            │
│  3. npm ci (install)         │
│  4. npm test (Jest)          │
│  5. Upload coverage report   │
└────────────┬────────────────┘
             │  ✅ Both matrix jobs PASS
             ▼
┌─────────────────────────────┐
│  Job 2: docker-build-push    │   Only runs on push to main
│  ─────────────────────────  │
│  1. Checkout code            │
│  2. Login to Docker Hub      │
│  3. Generate image tags      │
│  4. Setup Docker Buildx      │
│  5. Build & push image       │
└─────────────────────────────┘
             │
             ▼
   📦 Docker Hub: yourusername/nodejs-demo-app:latest
```

---

## ⚙️ Setup Instructions

### Step 1: Fork / Clone This Repo

```bash
git clone https://github.com/YOUR_USERNAME/nodejs-demo-app.git
cd nodejs-demo-app
```

Or fork it directly on GitHub and clone your fork.

---

### Step 2: Create a Docker Hub Account & Token

1. Sign up at [hub.docker.com](https://hub.docker.com) (free)
2. Go to **Account Settings → Security → New Access Token**
3. Name it something like `github-actions-token`
4. Set permission to **Read, Write, Delete**
5. **Copy the token** — you'll only see it once!

---

### Step 3: Add GitHub Secrets

> **Never put credentials in your code or workflow YAML.** GitHub Secrets are encrypted and injected at runtime.

1. Open your GitHub repository
2. Go to **Settings → Secrets and variables → Actions**
3. Click **New repository secret** and add these two secrets:

| Secret Name           | Value                                    |
|-----------------------|------------------------------------------|
| `DOCKERHUB_USERNAME`  | Your Docker Hub username (e.g. `johndoe`) |
| `DOCKERHUB_TOKEN`     | The access token you copied in Step 2    |

The workflow references them as `${{ secrets.DOCKERHUB_USERNAME }}` and `${{ secrets.DOCKERHUB_TOKEN }}` — they are **never** printed in logs.

---

### Step 4: Trigger the Pipeline

Make any change and push to `main`:

```bash
# Make a small change (e.g. update README)
git add .
git commit -m "feat: trigger CI/CD pipeline"
git push origin main
```

Then go to your repository → **Actions tab** to watch the pipeline run in real time.

A successful run looks like this:

```
✅ build-and-test (18.x)  — passed in ~45s
✅ build-and-test (20.x)  — passed in ~40s
✅ docker-build-and-push  — passed in ~60s
```

---

## 💻 How to Run Locally

```bash
# Install dependencies
npm install

# Start the development server (with auto-reload)
npm run dev

# Or start in production mode
npm start
```

Visit: [http://localhost:3000](http://localhost:3000)

**Or run using Docker:**

```bash
# Pull the latest image
docker pull YOUR_DOCKERHUB_USERNAME/nodejs-demo-app:latest

# Run the container
docker run -p 3000:3000 YOUR_DOCKERHUB_USERNAME/nodejs-demo-app:latest
```

---

## 🧪 Running Tests Locally

```bash
# Run all tests
npm test

# Run tests with watch mode (re-runs on file change)
npx jest --watch

# Run tests and generate coverage report
npx jest --coverage
```

The test suite includes **10 tests** covering:
- ✅ Home route response
- ✅ Health check endpoint
- ✅ Greeting with a name parameter
- ✅ Calculator: add, subtract, multiply, divide
- ✅ Division by zero error handling
- ✅ Invalid operation handling
- ✅ Non-numeric input validation
- ✅ 404 for unknown routes

---

## 📚 What I Learned

### CI/CD & GitHub Actions
- **What CI/CD means in practice**: Every push automatically validates and ships code — no manual steps needed
- **Workflow YAML structure**: Understanding `on`, `jobs`, `steps`, `uses`, `run`, and `needs` keywords
- **Matrix builds**: Running tests across multiple Node.js versions simultaneously to catch compatibility issues
- **Job dependencies**: Using `needs: build-and-test` to gate the Docker push behind passing tests
- **Secrets management**: Using GitHub Secrets to safely inject credentials without ever writing them in code
- **Artifacts**: Uploading test coverage reports for review after each run

### Docker
- **Dockerfile best practices**: Using `alpine` for a smaller image, `npm ci --only=production` to exclude dev deps, running as a non-root user for security
- **Layer caching**: Copying `package*.json` before source code so Docker only re-runs `npm install` when dependencies change
- **Docker Buildx**: The modern builder that supports caching and multi-platform builds
- **GitHub Actions cache for Docker**: Using `cache-from: type=gha` dramatically speeds up subsequent builds

### Security Best Practices
- Never commit credentials — always use secrets / environment variables
- Use `npm ci` instead of `npm install` for reproducible builds
- Run containers as a non-root user
- Use access tokens (not passwords) for Docker Hub

---

## 🐛 Issues & Resolutions

| Issue | Root Cause | Resolution |
|-------|-----------|------------|
| `npm test` hung in CI | Jest doesn't exit after async tests | Added `--forceExit` flag to Jest config |
| Docker push failed with "unauthorized" | Wrong secret name in YAML | Verified secret names match exactly (case-sensitive) |
| Image not showing on Docker Hub | Push only runs on `main` branch push, not PRs | Confirmed `if: github.ref == 'refs/heads/main'` condition |
| Slow CI builds | `node_modules` re-installed every run | Added `cache: 'npm'` to `setup-node` action |
| Large Docker image size | Base image included dev tools | Switched from `node:20` to `node:20-alpine` (65MB vs 1GB) |

---

## 🔗 Links

- 📦 **Docker Hub Image**: `https://hub.docker.com/r/YOUR_USERNAME/nodejs-demo-app`
- ⚙️ **GitHub Actions Docs**: https://docs.github.com/en/actions
- 🐳 **Docker Hub**: https://hub.docker.com

---

## 📄 License

MIT © DevOps Intern — built as part of a CI/CD learning task.
