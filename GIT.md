# Git setup & push

## What's ignored (never pushed)

| Path | Why |
|------|-----|
| `.env`, `mobile/.env` | Secrets, API keys, local IP |
| `prisma/dev.db` | Your local SQLite data |
| `node_modules/` | Dependencies (reinstall with `npm install`) |
| `.next/`, `mobile/.expo/` | Build / cache output |

Templates **are** committed: `.env.example`, `mobile/.env.example`.

---

## First push to GitHub

### 1. Create an empty repo on GitHub

- New repository → name e.g. `hyrox-training-planner`
- **Do not** add README, .gitignore, or license (this project already has them)

### 2. Connect remote and push

```powershell
cd C:\Users\kusha\Projects\hyrox-training-planner

# Replace with your repo URL
git remote add origin https://github.com/YOUR_USERNAME/hyrox-training-planner.git

git branch -M main
git push -u origin main
```

SSH:

```powershell
git remote add origin git@github.com:YOUR_USERNAME/hyrox-training-planner.git
git push -u origin main
```

### 3. Clone on another machine

```bash
git clone https://github.com/YOUR_USERNAME/hyrox-training-planner.git
cd hyrox-training-planner
```

Then follow **[SETUP.md](./SETUP.md)** (`npm install`, copy `.env` files, `db:push`, etc.).

---

## Daily workflow

```powershell
git status
git add .
git commit -m "Describe your change"
git push
```

---

## Before you commit

Quick safety check:

```powershell
git status
```

Confirm you do **not** see:

- `.env`
- `mobile/.env`
- `prisma/dev.db`

If any appear, they are not ignored correctly — do not commit them.

---

## Branches (optional)

```powershell
git checkout -b feature/my-change
# ... work ...
git push -u origin feature/my-change
```

Open a pull request on GitHub to merge into `main`.
