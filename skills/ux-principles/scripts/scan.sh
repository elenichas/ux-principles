#!/usr/bin/env bash
# UX principles scan: prints search hits grouped by principle, as leads for a manual review.
# Hits are candidates, not findings — check each one against the principle's reference file.
#
# Usage: scan.sh [repo-path] [max-hits-per-check]
# Uses ripgrep (rg) when available, otherwise grep. Web front-end files only.

set -u
ROOT="${1:-.}"
MAX="${2:-15}"

if [ ! -d "$ROOT" ]; then echo "Not a directory: $ROOT" >&2; exit 1; fi

EXTS="ts tsx js jsx vue svelte html astro css scss"
EXCLUDES="node_modules dist build .next .nuxt .svelte-kit out coverage .git vendor"

# search <extended-regex>: prints file:line:text
search() {
  if command -v rg >/dev/null 2>&1; then
    local args=()
    for e in $EXTS; do args+=(-g "*.$e"); done
    for x in $EXCLUDES; do args+=(-g "!$x/**"); done
    rg -n --no-heading -e "$1" "${args[@]}" "$ROOT" 2>/dev/null
  else
    local args=()
    for e in $EXTS; do args+=(--include="*.$e"); done
    for x in $EXCLUDES; do args+=(--exclude-dir="$x"); done
    grep -rnE "${args[@]}" -e "$1" "$ROOT" 2>/dev/null
  fi
}

# count_per_file <regex> <min>: files with at least <min> matching lines
count_per_file() {
  search "$1" | cut -d: -f1 | sort | uniq -c | awk -v m="$2" '$1 >= m { printf "  %s  (%d)\n", $2, $1 }' | sort -t'(' -k2 -rn | head -n "$MAX"
}

show() { head -n "$MAX" | cut -c1-220 | sed 's/^/  /'; }

section() { printf '\n## %s\n' "$1"; }
check() { printf '\n- %s\n' "$1"; }

echo "# UX principles scan: $ROOT"
echo "(leads only — verify each against references/*.md, including 'When not to apply it')"

section "1. Progressive disclosure"
check "Files with many form controls (8+), candidates for an Advanced section"
count_per_file '<(input|Input|select|Select|textarea|Textarea|Switch|Checkbox|RadioGroup)[ />]' 8
check "Already applied (collapsible / advanced sections)"
search 'Collapsible|Accordion|<details|Advanced|More (options|settings)|Show more' | show

section "2. Visibility of system status"
check "Errors swallowed or only logged"
search 'catch *\([^)]*\) *\{ *(\}|console\.(log|error|warn))' | show
check "Files making requests with no visible pending state (no isPending/isLoading/loading/disabled/aria-busy)"
for f in $(search 'fetch\(|axios\.|useMutation|\.mutate\(|mutateAsync|\$fetch\(' | cut -d: -f1 | sort -u); do
  grep -qE 'isPending|isLoading|isSubmitting|loading|pending|disabled=|aria-busy|Spinner|Loader' "$f" || echo "  $f"
done | head -n "$MAX"
check "Live regions present (status announced to screen readers)"
search 'aria-live|role="status"' | show

section "3. Hick's law"
check "Files with many buttons (10+)"
count_per_file '<(button|Button)[ >]' 10
check "Long option lists in selects / menus"
count_per_file '<(option|SelectItem|DropdownMenuItem|MenuItem)[ >]' 10

section "4. Fitts's law"
check "Small interactive targets"
search '<(button|Button|a|Link)[^>]*(size-[3-7][^0-9]|h-[3-7] w-[3-7]|w-[3-7] h-[3-7]|h-\[(1[0-9]|2[0-9]|3[0-9])px\]|size="(xs|icon-xs|icon-sm|sm)")' | show
check "Hamburger / top menus (check mobile navigation reach)"
search 'aria-label="(Open )?[Mm]enu"|HamburgerIcon|MenuIcon|navbar-toggler' | show

section "5. Error prevention"
check "Free-text inputs for structured values (dates, phones, numbers)"
search '(placeholder="[^"]*(MM/DD|DD/MM|YYYY|dd/mm|mm/dd|\+[0-9])|type="text"[^>]*(date|Date|phone|Phone|amount|Amount|qty|quantity))' | show
check "Number inputs without min/max"
search 'type="number"' | grep -vE 'min=|max=' | show
check "Validation only on submit (handlers that set many errors at once)"
search 'setErrors\(|errors\.push\(' | show

section "6. Recognition over recall"
check "Exact-match search / filtering"
search '\.(includes|startsWith|indexOf)\( *(q|query|search|term|filter|keyword)[A-Za-z]*(\.[a-zA-Z]+\(\))* *\)' | show
check "Inputs asking for IDs or codes"
search 'placeholder="[^"]*(\bID\b|\bid\b|identifier|code|UUID)' | show
check "Already applied (autocomplete, recents, comboboxes)"
search 'autocomplete|Autocomplete|Combobox|combobox|[Rr]ecent(ly)?|[Ss]uggestion' | show

section "7. Visual hierarchy"
check "Files with several primary-styled buttons (3+)"
count_per_file 'variant="(default|primary)"|btn-primary|bg-(primary|indigo-600|blue-600)' 3

section "8. Undo over confirm"
check "Confirmation before (possibly reversible) actions"
search 'window\.confirm|[^a-zA-Z_.]confirm\(|AlertDialog|ConfirmDialog|[Cc]onfirm(ing|ation)|Are you sure' | grep -viE 'placeholder|aria-label' | show
check "Hard deletes"
search "method: *['\"]DELETE|axios\.delete\(|(api|client|http|db|prisma\.[a-zA-Z]+)\.delete\(|DELETE FROM|\.destroy\(" | show
check "Already applied (undo)"
search '[Uu]ndo|[Rr]estore|softDelete|deletedAt|trashed' | show

section "9. Gestalt: proximity"
check "Form-heavy files using a single spacing value (check grouping by eye)"
for f in $(search '<(input|Input|select|Select|textarea|Textarea)[ />]' | cut -d: -f1 | sort | uniq -c | awk '$1 >= 5 {print $2}'); do
  n=$(grep -oE '(gap|space-y)-[0-9.]+' "$f" | sort -u | wc -l | tr -d ' ')
  [ "$n" -le 1 ] && echo "  $f  (distinct gap/space-y values: $n)"
done | head -n "$MAX"

section "10. Perceived performance"
check "Spinner-only loading states"
search '(isLoading|loading|isPending|isFetching) *(\?|&&) *(\(?<)?(Spinner|Loader|CircularProgress|Loading)' | show
search 'if *\( *(isLoading|loading)[^)]*\) *return *(\(?<)?(Spinner|Loader|Loading|CircularProgress)' | show
check "Images without size or aspect ratio (layout shift)"
search '<img[ >]' | grep -vE 'width=|height=|aspect-|h-\[|h-[0-9]|size-|fill' | show
check "Mutations without optimistic update (files with useMutation and no onMutate/useOptimistic)"
for f in $(search 'useMutation|useFetcher|useActionState' | cut -d: -f1 | sort -u); do
  grep -qE 'onMutate|useOptimistic|optimistic' "$f" || echo "  $f"
done | head -n "$MAX"
check "Already applied (skeletons, optimistic UI)"
search '[Ss]keleton|useOptimistic|onMutate' | show

echo
echo "Done. Next: pick the hits on the main user tasks and read the matching references/*.md."
