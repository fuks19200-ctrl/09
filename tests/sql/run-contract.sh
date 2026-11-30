#!/usr/bin/env bash
# Runs against the GitHub Actions ephemeral Postgres service only.
set -euo pipefail
container_id="${1:?pass ephemeral CI service container ID}"
[[ "$container_id" =~ ^[a-f0-9]{12,64}$ ]] || { echo "Invalid service container ID"; exit 1; }
[[ "${GITHUB_ACTIONS:-}" == "true" ]] || { echo "CI-only isolated fixture"; exit 1; }
psqlqa(){ docker exec -i "$container_id" psql -X -v ON_ERROR_STOP=1 -U postgres -d multum_contract_qa "$@"; }
query(){ psqlqa -Atq -c "$1"; }
expect(){ if [[ "$1" != "$2" ]]; then echo "FAIL: $3"; exit 1; fi; echo "PASS: $3"; }
[[ "$(query 'select current_database()')" == "multum_contract_qa" ]]
psqlqa < tests/sql/contract-fixture.sql >/dev/null
expect "$(query "SET ROLE qa_authenticated; SET request.jwt.claim.sub='00000000-0000-4000-8000-000000000001'; SELECT string_agg(label,',') FROM qa_contract.purchases")" "fixture alpha" "RLS alpha sees only own row"
expect "$(query "SET ROLE qa_authenticated; SET request.jwt.claim.sub='00000000-0000-4000-8000-000000000002'; SELECT string_agg(label,',') FROM qa_contract.purchases")" "fixture beta" "RLS beta sees only own row"
expect "$(query "SET ROLE qa_authenticated; SET request.jwt.claim.sub='00000000-0000-4000-8000-000000000001'; SELECT count(*) FROM qa_contract.purchases WHERE user_id='00000000-0000-4000-8000-000000000002'")" "0" "cross-user query denied by RLS"
expect "$(query "SELECT has_table_privilege('qa_anon','qa_contract.purchases','SELECT')")" "f" "anonymous cannot read purchases"
expect "$(query "SELECT has_table_privilege('qa_authenticated','qa_contract.orders','INSERT') OR has_table_privilege('qa_authenticated','qa_contract.orders','SELECT')")" "f" "authenticated cannot directly access orders"
expect "$(query "SELECT has_function_privilege('qa_anon','qa_contract.accept_fixture(uuid,text,text)','EXECUTE') OR has_function_privilege('qa_authenticated','qa_contract.accept_fixture(uuid,text,text)','EXECUTE')")" "f" "public roles cannot execute intake RPC"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
id="10000000-0000-4000-8000-000000000001"
for i in 1 2 3; do query "SELECT qa_contract.accept_fixture('$id','source-a','fixture-one')->>'number'" > "$tmp/$i" & done
wait
expect "$(cat "$tmp"/[123] | sort -u | wc -l | tr -d ' ')" "1" "concurrent duplicate requests share receipt"
expect "$(query 'SELECT count(*) FROM qa_contract.orders')" "1" "concurrent duplicate inserts one row"
expect "$(query "SELECT qa_contract.accept_fixture('10000000-0000-4000-8000-000000000002','source-a','fixture-one')->>'duplicate'")" "true" "identical content duplicate"
for i in 3 4 5 6; do query "SELECT qa_contract.accept_fixture('10000000-0000-4000-8000-00000000000$i','source-a','fixture-$i')" >/dev/null; done
expect "$(query "SELECT qa_contract.accept_fixture('10000000-0000-4000-8000-000000000007','source-a','fixture-7')->>'limited'")" "true" "per-source cap"
expect "$(query "SELECT count(*) FROM qa_contract.orders WHERE source_key='source-a'")" "5" "rate-limit does not insert"
query "INSERT INTO qa_contract.orders(request_id,source_key,content) SELECT md5('global-fixture-'||g)::uuid,'other-'||g,'fixture' FROM generate_series(1,55) g" >/dev/null
expect "$(query "SELECT qa_contract.accept_fixture('10000000-0000-4000-8000-000000000008','fresh-source','fixture-8')->>'limited'")" "true" "global cap"
expect "$(query 'SELECT count(*) FROM qa_contract.orders')" "60" "global cap does not insert"
echo "13 PostgreSQL contract-fixture checks passed. Not actual deployed schema, Auth or Telegram acceptance."
