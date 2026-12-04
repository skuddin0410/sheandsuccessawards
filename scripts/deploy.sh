#!/usr/bin/env bash
# Usage: scripts/deploy.sh staging|production
# Requires: AWS CLI v2, AWS SAM CLI, Node 20+, credentials for the target account (aws sso login / profile).
set -euo pipefail
ENV="${1:?usage: deploy.sh staging|production}"
cd "$(dirname "$0")/.."

if [[ "$ENV" == "production" ]]; then
  read -r -p "Deploy to PRODUCTION? Type the word 'production' to continue: " ok
  [[ "$ok" == "production" ]] || { echo "Aborted."; exit 1; }
fi

echo "==> 1/4 Infrastructure (SAM)"
( cd infra && sam build && sam deploy --config-env "$ENV" )

STACK="ss-awards-$ENV"
out() { aws cloudformation describe-stacks --stack-name "$STACK" --region ca-central-1 --query "Stacks[0].Outputs[?OutputKey=='$1'].OutputValue" --output text; }
BUCKET="$(out SiteBucketName)"; DIST_ID="$(out DistributionId)"; DOMAIN="$(out DistributionDomain)"

echo "==> 2/4 Build"
SITE_URL=$([[ "$ENV" == production ]] && echo "https://sheandsuccessawards.ca" || echo "https://$DOMAIN") \
ENV_NAME="$ENV" node scripts/build.mjs

RELEASE="$(git rev-parse --short HEAD 2>/dev/null || date +%Y%m%d%H%M%S)"
echo "==> 3/4 Upload release $RELEASE to s3://$BUCKET"
# Long-cache static assets (filenames are stable; bump names when replacing an image/PDF).
aws s3 sync dist/assets "s3://$BUCKET/assets" --delete --cache-control "public,max-age=2592000"
aws s3 sync dist/vendor "s3://$BUCKET/vendor" --delete --cache-control "public,max-age=31536000,immutable"
aws s3 sync dist/css "s3://$BUCKET/css" --delete --cache-control "public,max-age=300" --content-type "text/css; charset=utf-8"
aws s3 sync dist/js "s3://$BUCKET/js" --delete --cache-control "public,max-age=300" --content-type "application/javascript"
# Short-cache code and pages so releases and rollbacks take effect quickly.
for f in support.js site-config.js SiteHeader.dc.html SiteFooter.dc.html sitemap.xml robots.txt; do
  ct=$(case "$f" in *.js) echo "application/javascript";; *.html) echo "text/html; charset=utf-8";; *.xml) echo "application/xml";; *) echo "text/plain";; esac)
  aws s3 cp "dist/$f" "s3://$BUCKET/$f" --content-type "$ct" --cache-control "public,max-age=300" --metadata "release=$RELEASE"
done
for p in dist/pages/*; do
  aws s3 cp "$p" "s3://$BUCKET/$(basename "$p")" --content-type "text/html; charset=utf-8" --cache-control "public,max-age=300" --metadata "release=$RELEASE"
done

echo "==> 4/4 Invalidate CDN"
aws cloudfront create-invalidation --distribution-id "$DIST_ID" --paths "/*" >/dev/null
echo "Done. $ENV is live at https://$DOMAIN (release $RELEASE)"
