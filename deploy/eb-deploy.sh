#!/usr/bin/env bash
# Deploy the website image tagged <tag> (the git sha, built by .github/workflows/deploy-production.yml)
# to the ptofthecity-v2-web-production Beanstalk environment (production account, Docker platform).
#
#   deploy/eb-deploy.sh <tag>
#
# Nothing is baked into the image: the API URL and the other NUXT_PUBLIC_* values are environment
# properties of the Beanstalk environment (Terraform). Rollback = deploy the previous tag.
set -euo pipefail
TAG=${1:?image tag (git sha)}
REGION=${AWS_REGION:-us-east-1}
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
REPO=ptofthecity-v2/web
APP=ptofthecity-v2-web
ENV_NAME=ptofthecity-v2-web-production
IMAGE="${ACCOUNT}.dkr.ecr.${REGION}.amazonaws.com/${REPO}:${TAG}"
LABEL=${VERSION_LABEL:-"$(date -u +%Y%m%d-%H%M%S)-web-${TAG:0:12}"}

aws ecr describe-images --region "$REGION" --repository-name "$REPO" --image-ids imageTag="$TAG" >/dev/null \
  || { echo "image $IMAGE is not in ECR" >&2; exit 1; }

TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cat > "$TMP/Dockerrun.aws.json" <<JSON
{
  "AWSEBDockerrunVersion": "1",
  "Image": { "Name": "${IMAGE}", "Update": "true" },
  "Ports": [ { "ContainerPort": "3000" } ],
  "Logging": "/var/log/app"
}
JSON
python3 -c 'import json,sys; json.load(open(sys.argv[1]))' "$TMP/Dockerrun.aws.json"
(cd "$TMP" && zip -q bundle.zip Dockerrun.aws.json)

BUCKET=$(aws elasticbeanstalk create-storage-location --region "$REGION" --query S3Bucket --output text)
KEY="${APP}/${LABEL}.zip"
aws s3 cp "$TMP/bundle.zip" "s3://${BUCKET}/${KEY}" --region "$REGION" --only-show-errors
aws elasticbeanstalk create-application-version --region "$REGION" \
  --application-name "$APP" --version-label "$LABEL" --description "${GITHUB_REPOSITORY:-local}@${TAG:0:7} by ${GITHUB_ACTOR:-$(whoami)}" \
  --source-bundle "S3Bucket=${BUCKET},S3Key=${KEY}" --process >/dev/null
for _ in $(seq 1 36); do
  STATUS=$(aws elasticbeanstalk describe-application-versions --region "$REGION" --application-name "$APP" \
    --version-labels "$LABEL" --query 'ApplicationVersions[0].Status' --output text)
  case "$STATUS" in PROCESSED) break;; FAILED) echo "version $LABEL FAILED validation" >&2; exit 1;; esac
  sleep 5
done
echo "version $LABEL registered"

aws elasticbeanstalk update-environment --region "$REGION" --environment-name "$ENV_NAME" --version-label "$LABEL" >/dev/null
echo "deploying $LABEL to $ENV_NAME ..."
for _ in $(seq 1 90); do
  sleep 20
  ST=$(aws elasticbeanstalk describe-environments --region "$REGION" --environment-names "$ENV_NAME" --query 'Environments[0].Status' --output text)
  [ "$ST" = "Ready" ] && break
done
aws elasticbeanstalk describe-environments --region "$REGION" --environment-names "$ENV_NAME" \
  --query 'Environments[0].{env:EnvironmentName,health:Health,healthStatus:HealthStatus,status:Status,version:VersionLabel}' --output table
RUNNING=$(aws elasticbeanstalk describe-environments --region "$REGION" --environment-names "$ENV_NAME" --query 'Environments[0].VersionLabel' --output text)
if [ "$RUNNING" != "$LABEL" ]; then
  echo "$ENV_NAME is running $RUNNING, not $LABEL - Beanstalk rolled the deployment back. Check: aws elasticbeanstalk describe-events --environment-name $ENV_NAME --max-items 30" >&2
  exit 1
fi
echo "done: $LABEL on $ENV_NAME"
