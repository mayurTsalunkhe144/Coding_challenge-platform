# Use an official Python base
FROM python:3.10-slim

# Install build tools and runtimes
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    g++ \
    gcc \
    nodejs \
    npm \
    openjdk-11-jdk-headless \
    curl \
    ca-certificates \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Create a non-root user (recommended)
RUN useradd -m runner && mkdir -p /sandbox && chown runner:runner /sandbox

WORKDIR /app

# Copy app files
COPY server.py /app/server.py
COPY requirements.txt /app/requirements.txt

# Install Python deps
RUN pip install --no-cache-dir -r requirements.txt

# Expose port
EXPOSE 8000

# Run as non-root
USER runner

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/ || exit 1

CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--log-level", "info"]
