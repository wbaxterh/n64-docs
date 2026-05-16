#!/bin/bash
# Deploy N64.wasm docs to n64.weshuber.com
# Usage: ./deploy.sh

set -e

echo "Building site..."
npm run build

echo "Uploading to S3..."
aws s3 sync build/ s3://n64-weshuber-com/ --delete

echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation --distribution-id E3TUY9IKL5Q2C9 --paths "/*" --query "Invalidation.Id" --output text

echo "Done! Site will be live at https://n64.weshuber.com in ~60 seconds."
