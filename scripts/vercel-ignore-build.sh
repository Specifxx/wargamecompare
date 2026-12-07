#!/usr/bin/env bash
# Vercel "Ignored Build Step" for WargameCompare, wired from vercel.json's `ignoreCommand`. Vercel runs it in the
# repository root before each deployment: exit 0 skips the build, exit 1 builds.
#
# PRODUCTION BUILDS ONLY A RELEASE: a commit whose SUBJECT carries the literal marker [deploy] (any case). The daily
# price import's data commit (refresh-prices.yml) carries it, so there is one build a day; code commits ride it. A
# release out of turn: run "Release now" (release.yml), which lands an empty [deploy] commit. Each build empties the CDN
# cache, and on the sister sites a build per push was what ran up the bills (Rift Compare's DECISIONS.md, 2026-09-11).
# The SUBJECT only: a body that mentions the marker in prose does not deploy.
#
# PREVIEW AND DEVELOPMENT BUILDS ARE OFF: a preview builds only when the SUBJECT carries [preview], added only when the
# owner asks for one. claude/* and ccr-* branches never deploy at all (vercel.json).
#
# Fail open on production: an unreadable subject, or git unable to compare HEAD^ with HEAD on a [deploy] commit,
# builds. VERCEL_ENV unset is treated as production. Pinned by tests/vercel-ignore-build.test.ts.
set -u

PREVIEW_MARKER='[preview]'
DEPLOY_MARKER='[deploy]'

git diff --quiet HEAD^ HEAD -- . 2>/dev/null
diff=$? # 0: nothing under this app changed; 1: it changed; anything else: git could not tell

env="${VERCEL_ENV:-}"
if [ "$env" = "preview" ] || [ "$env" = "development" ]; then
  msg="${VERCEL_GIT_COMMIT_MESSAGE:-}"
  if [ -z "$msg" ]; then
    msg="$(git log -1 --format=%B 2>/dev/null || true)"
  fi
  subject="$(printf '%s\n' "$msg" | head -n 1)"
  if [ -z "$subject" ] || ! printf '%s' "$subject" | grep -qiF -- "$PREVIEW_MARKER"; then
    echo "[vercel-ignore-build] VERCEL_ENV=$env: previews are off (owner, 2026-10-14) — skipping. Put '$PREVIEW_MARKER' in the commit SUBJECT only when the owner asks for a preview."
    exit 0
  fi
  if [ "$diff" -eq 0 ]; then
    echo "[vercel-ignore-build] VERCEL_ENV=$env: '$PREVIEW_MARKER' in the subject, but nothing changed — skipping."
    exit 0
  fi
  echo "[vercel-ignore-build] VERCEL_ENV=$env: '$PREVIEW_MARKER' in the commit subject — building the preview that was asked for."
  exit 1
fi

msg="${VERCEL_GIT_COMMIT_MESSAGE:-}"
if [ -z "$msg" ]; then
  msg="$(git log -1 --format=%B 2>/dev/null || true)"
fi
subject="$(printf '%s\n' "$msg" | head -n 1)"
label="VERCEL_ENV=${env:-unset (treated as production)}"
if [ -z "$subject" ]; then
  echo "[vercel-ignore-build] $label: the commit subject could not be read — building, to fail open."
  exit 1
fi
if ! printf '%s' "$subject" | grep -qiF -- "$DEPLOY_MARKER"; then
  echo "[vercel-ignore-build] $label: no '$DEPLOY_MARKER' in the commit subject — skipping; this commit rides the next release (the daily price import's data commit)."
  exit 0
fi

# ── AT MOST ONE PRODUCTION BUILD EVERY 12 HOURS (owner, 2026-11-02) ─────────
# Vercel cost Nov 1 was $11.82 against a $5–6 a day ceiling, and Build CPU was
# the largest line: the [deploy] gate held, but sessions landed 7–14 [deploy]
# commits a day per site ("deploy it now" manual releases). So a [deploy]
# commit within MIN_GAP_HOURS of the last production deployment is skipped and
# rides the next release. [urgent] in the SUBJECT overrides it, only when the
# owner says a release cannot wait. The last deployment is
# VERCEL_GIT_PREVIOUS_SHA (Vercel sets it in this step); when it is unset or
# cannot be read, build (fail open).
MIN_GAP_HOURS="${MIN_GAP_HOURS:-12}"
# ── [urgent] TOO HAS A FLOOR: EIGHT HOURS (owner, 2026-11-19) ────────────────
# [urgent] used to skip the gap altogether, and on 17–18 Nov the network built
# production 94 and 137 times a day (about eight builds per site per day, nearly
# all [urgent]); Vercel reached $10.27 a day against the $6 cap. Now an [urgent]
# commit builds only when production last built at least URGENT_MIN_GAP_HOURS
# ago, so a site builds at most three times a day and the whole network (19
# projects) at most 57, normally about 25. Batch urgent changes into one release.
URGENT_MIN_GAP_HOURS="${URGENT_MIN_GAP_HOURS:-8}"
# PRICE RELEASES IGNORE EVERY LIMIT (owner, 2026-12-04). A data commit always builds.
DATA_RELEASE_RE='^(data: (daily |weekly )?prices|data: prices|Card prices:)'
recent_production_build() {
  printf '%s' "$subject" | grep -qE -- "$DATA_RELEASE_RE" && return 1
  local gap_hours="$MIN_GAP_HOURS"
  # [owner-now] (owner, 2026-11-28 and 2026-11-30: "have all of them sooner"): the owner's own
  # override for one release that cannot wait for the 8-hour floor. Only when the owner says so.
  printf '%s' "$subject" | grep -qiF -- '[owner-now]' && return 1
  printf '%s' "$subject" | grep -qiF -- '[urgent]' && gap_hours="$URGENT_MIN_GAP_HOURS"
  local prev="${VERCEL_GIT_PREVIOUS_SHA:-}" prev_ts now
  [ -z "$prev" ] && return 1
  if ! git cat-file -e "${prev}^{commit}" 2>/dev/null; then
    GIT_TERMINAL_PROMPT=0 timeout 30 git fetch --quiet --deepen=200 origin >/dev/null 2>&1 || true
  fi
  prev_ts="$(git show -s --format=%ct "$prev" 2>/dev/null || true)"
  [ -z "$prev_ts" ] && return 1
  now="${NOW_EPOCH:-$(date +%s)}"
  [ $(( now - prev_ts )) -lt $(( gap_hours * 3600 )) ]
}
if [ "$env" != "preview" ] && [ "$env" != "development" ] \
  && printf '%s' "$subject" | grep -qiF -- '[deploy]' && recent_production_build; then
  echo "[vercel-ignore-build] [deploy] in the subject, but production last built too recently (${VERCEL_GIT_PREVIOUS_SHA:0:7}) — skipping; it rides the next release. (Gap: ${MIN_GAP_HOURS}h, or ${URGENT_MIN_GAP_HOURS}h with [urgent] in the subject.)"
  exit 0
fi

case "$diff" in
  0)
    # An EMPTY [deploy] commit is a release on purpose (release.yml lands one); a [deploy] commit that changed only
    # another app of another project is not this app's.
    if git diff --quiet HEAD^ HEAD 2>/dev/null; then
      echo "[vercel-ignore-build] $label: an empty '$DEPLOY_MARKER' commit — building the release."
      exit 1
    fi
    echo "[vercel-ignore-build] $label: '$DEPLOY_MARKER', but nothing changed — skipping."
    exit 0
    ;;
  1)
    echo "[vercel-ignore-build] $label: '$DEPLOY_MARKER' and the commit changed files — building."
    exit 1
    ;;
  *)
    echo "[vercel-ignore-build] $label: '$DEPLOY_MARKER', and git could not compare HEAD^ with HEAD (status $diff) — building, to fail open."
    exit 1
    ;;
esac
