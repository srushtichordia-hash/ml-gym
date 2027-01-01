# Launch ML GYM Backend (FastAPI) and Frontend (Vite)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Start-Process -FilePath "$root\backend\.venv\Scripts\python.exe" -ArgumentList "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000" -WorkingDirectory "$root\backend"
Set-Location "$root\frontend"
npm run dev -- --port 5173
