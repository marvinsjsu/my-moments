#!/usr/bin/env bash
# Thin wrapper around the Trello REST API, used by the /implement-feature skill.
#
# Requires TRELLO_API_KEY and TRELLO_TOKEN in the environment
# (create both at https://trello.com/power-ups/admin).
# Credentials are sent in the Authorization header, never in the URL.
#
# Usage:
#   trello.sh whoami                              verify credentials
#   trello.sh card    <card-id|short-link|url>    card with checklists, comments, attachments, list, board
#   trello.sh lists   <board-id>                  open lists on a board
#   trello.sh move    <card-id> <list-id>         move card to a list
#   trello.sh comment <card-id>                   add a comment; text is read from stdin
#   trello.sh check   <card-id> <check-item-id> [complete|incomplete]
#   trello.sh create  <list-id> <name>            create a card; description read from stdin
#   trello.sh checklist <card-id> [name]          add a checklist; one item per stdin line
set -euo pipefail

API="https://api.trello.com/1"

die() { echo "trello.sh: $*" >&2; exit 1; }

[[ -n "${TRELLO_API_KEY:-}" && -n "${TRELLO_TOKEN:-}" ]] \
  || die "TRELLO_API_KEY and TRELLO_TOKEN must be set (create them at https://trello.com/power-ups/admin)"

AUTH="Authorization: OAuth oauth_consumer_key=\"${TRELLO_API_KEY}\", oauth_token=\"${TRELLO_TOKEN}\""

# Accepts a card id, an 8-char short link, or a trello.com/c/... URL; prints the id.
norm_id() {
  local raw=${1:-}
  if [[ $raw =~ trello\.com/c/([A-Za-z0-9]+) ]]; then
    echo "${BASH_REMATCH[1]}"
  elif [[ $raw =~ ^[A-Za-z0-9]+$ ]]; then
    echo "$raw"
  else
    die "not a valid Trello id, short link, or card URL: '$raw'"
  fi
}

pretty() { if command -v jq >/dev/null; then jq .; else cat; fi; }

req() { # req METHOD PATH [curl args...]
  local method=$1 path=$2
  shift 2
  curl -sS --fail-with-body -X "$method" \
    -H "$AUTH" -H "Accept: application/json" \
    "$API$path" "$@"
}

cmd=${1:-}
shift || true

case "$cmd" in
  whoami)
    req GET /members/me -G -d fields=username,fullName | pretty
    ;;
  card)
    id=$(norm_id "${1:-}")
    req GET "/cards/$id" -G \
      -d fields=name,desc,url,shortLink,idBoard,idList,labels,due,dueComplete \
      -d checklists=all \
      -d checklist_fields=name \
      -d attachments=true \
      -d attachment_fields=name,url \
      -d actions=commentCard \
      -d list=true -d list_fields=name \
      -d board=true -d board_fields=name,url \
      | pretty
    ;;
  lists)
    board=$(norm_id "${1:-}")
    req GET "/boards/$board/lists" -G -d filter=open -d fields=name | pretty
    ;;
  move)
    id=$(norm_id "${1:-}"); list=$(norm_id "${2:-}")
    req PUT "/cards/$id" -d "idList=$list" | pretty
    ;;
  comment)
    id=$(norm_id "${1:-}")
    req POST "/cards/$id/actions/comments" --data-urlencode "text@-" | pretty
    ;;
  check)
    id=$(norm_id "${1:-}"); item=$(norm_id "${2:-}"); state=${3:-complete}
    [[ $state == complete || $state == incomplete ]] || die "state must be complete or incomplete"
    req PUT "/cards/$id/checkItem/$item" -d "state=$state" | pretty
    ;;
  create)
    list=$(norm_id "${1:-}"); name=${2:-}
    [[ -n $name ]] || die "usage: create <list-id> <name>  (description on stdin)"
    req POST /cards --data-urlencode "idList=$list" --data-urlencode "name=$name" \
      --data-urlencode "desc@-" | jq '{id, name, shortLink, url}'
    ;;
  checklist)
    id=$(norm_id "${1:-}"); name=${2:-Acceptance criteria}
    cl=$(req POST /checklists -d "idCard=$id" --data-urlencode "name=$name" | jq -r .id)
    while IFS= read -r item; do
      [[ -n $item ]] || continue
      req POST "/checklists/$cl/checkItems" --data-urlencode "name=$item" >/dev/null
    done
    echo "checklist $cl created"
    ;;
  *)
    sed -n '2,16p' "$0" >&2
    exit 1
    ;;
esac
