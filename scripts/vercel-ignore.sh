#!/usr/bin/env bash
# Vercel "Ignored Build Step" (wired up in vercel.json).
# Exit 0 = skip this build. Exit 1 = build.
#
# This repository is connected to four Vercel projects, but only
# aivisibilitysite-tsrf is the live site. The three spares rebuilt every push,
# spending build minutes and queueing for the plan's build slot. They are
# skipped here; delete them in the Vercel dashboard to remove them entirely.
#
# Fails safe: the live project always builds, and anything this script cannot
# positively identify as a spare builds too (including when the variables it
# reads are missing).
url="${VERCEL_URL:-}"
prod="${VERCEL_PROJECT_PRODUCTION_URL:-}"

case "$url" in aivisibilitysite-tsrf*) exit 1 ;; esac
case "$prod" in aivisibilitysite-tsrf*) exit 1 ;; esac

spare() {
  echo "Skipping: this is a spare copy of the site, not the live project (scripts/vercel-ignore.sh)."
  exit 0
}
case "$prod" in aivisibilitysite-su46* | aivisibilitysite-uiw4* | aivisibilitysite.vercel.app) spare ;; esac
case "$url" in aivisibilitysite-su46-* | aivisibilitysite-uiw4-*) spare ;; esac
# The plain "aivisibilitysite" project: aivisibilitysite-<9-character hash>-<team>.vercel.app
if [[ "$url" =~ ^aivisibilitysite-[a-z0-9]{9}- ]]; then spare; fi

exit 1
