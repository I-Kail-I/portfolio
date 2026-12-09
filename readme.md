# Development storage

The backend now transfers image bytes directly between the browser and an S3-compatible object store. For local development, start the infrastructure from the repository root:

```sh
docker compose up -d
```

The Compose setup runs RustFS at `http://localhost:9000` (S3 API) and `http://localhost:9001` (console), creates the `portfolio-images` bucket, and configures browser CORS for the local frontend origins.

Configure the backend environment with:

```env
AWS_ENDPOINT_URL_S3=http://localhost:9000
AWS_ACCESS_KEY_ID=portfolio_dev_access
AWS_SECRET_ACCESS_KEY=portfolio_dev_secret_change_me
AWS_REGION=us-east-1
S3_BUCKET=portfolio-images
S3_FORCE_PATH_STYLE=true
```

The frontend requests a short-lived signed PUT URL, uploads the file directly to RustFS/S3, then asks the backend to verify and activate the image. Image reads redirect to short-lived signed GET URLs. The S3 endpoint used to sign URLs must be reachable by the browser, and its bucket CORS policy must allow the frontend origin and `PUT` requests. Replace the development credentials and configure the matching endpoint/bucket CORS for production.
