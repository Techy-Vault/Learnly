from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, lumi, chapters, quizzes, progress, youtube, bounties, voice

app = FastAPI(
    title="Learnly AI Platform API",
    description="Backend API for the Learnly Indian student learning platform.",
    version="1.0.0",
)

# CORS Configuration
# Use ["*"] with allow_credentials=True: FastAPI/Starlette will echo the request origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Global Exception Handlers to ensure CORS headers are sent on ANY error
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request, exc):
    response = JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )
    origin = request.headers.get("origin")
    if origin:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
    return response

@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    response = JSONResponse(
        status_code=500,
        content={"detail": "Internal Server Error", "message": str(exc)},
    )
    origin = request.headers.get("origin")
    if origin:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
    return response

# Registering Routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(lumi.router, prefix="/api/v1")
app.include_router(chapters.router, prefix="/api/v1")
app.include_router(quizzes.router, prefix="/api/v1")
app.include_router(progress.router, prefix="/api/v1")
app.include_router(youtube.router, prefix="/api/v1")
app.include_router(bounties.router, prefix="/api/v1")
app.include_router(voice.router, prefix="/api/v1")

@app.get("/health", tags=["System"])
async def health_check():
    return {"status": "ok", "version": "1.0.0"}

