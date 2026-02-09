## Prereqs (Windows PowerShell, run as Admin)

Open a new terminal and verify:

```powershell
node -v
npm -v
```

## Frontend (Next.js)

**First-time setup**

```powershell
cd frontend
npm install
```

**Run (dev)**

```powershell
cd frontend
npm run dev
```

**Build static export**

```powershell
cd frontend
npm run build
npx next export
```

---
