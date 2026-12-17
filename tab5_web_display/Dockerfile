FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1

RUN apt-get update && apt-get install -y --no-install-recommends \
      chromium \
      libatomic1 \
      fonts-dejavu-core \
      fonts-liberation \
      fonts-noto-color-emoji \
      jq \
      ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY rootfs/app/requirements.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY rootfs/app/ /app/
COPY run.sh /run.sh
RUN chmod +x /run.sh

CMD ["/run.sh"]
