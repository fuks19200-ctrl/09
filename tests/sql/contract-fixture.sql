-- Test fixture only. Never apply as a migration. No production rows or credentials.
\set ON_ERROR_STOP on
DO $$ BEGIN IF current_database() <> 'multum_contract_qa' THEN RAISE EXCEPTION 'Isolated QA database required'; END IF; END $$;
CREATE SCHEMA qa_contract;
CREATE ROLE qa_anon NOLOGIN;
CREATE ROLE qa_authenticated NOLOGIN;
CREATE TABLE qa_contract.purchases(id integer PRIMARY KEY, user_id uuid NOT NULL, label text NOT NULL);
ALTER TABLE qa_contract.purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_purchase ON qa_contract.purchases FOR SELECT TO qa_authenticated
USING (user_id = nullif(current_setting('request.jwt.claim.sub',true),'')::uuid);
GRANT USAGE ON SCHEMA qa_contract TO qa_anon,qa_authenticated;
GRANT SELECT ON qa_contract.purchases TO qa_authenticated;
INSERT INTO qa_contract.purchases VALUES
(1,'00000000-0000-4000-8000-000000000001','fixture alpha'),
(2,'00000000-0000-4000-8000-000000000002','fixture beta');
CREATE TABLE qa_contract.orders(
 number bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 request_id uuid NOT NULL UNIQUE, source_key text NOT NULL, content text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE qa_contract.orders ENABLE ROW LEVEL SECURITY;
-- Representative contract for testing PostgreSQL primitives, not deployed MULTUM code.
CREATE FUNCTION qa_contract.accept_fixture(p_id uuid,p_source text,p_content text) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE n bigint;
BEGIN
 PERFORM pg_catalog.pg_advisory_xact_lock(991147);
 SELECT number INTO n FROM qa_contract.orders WHERE request_id=p_id AND source_key=p_source;
 IF FOUND THEN RETURN jsonb_build_object('number',n,'duplicate',true); END IF;
 SELECT number INTO n FROM qa_contract.orders WHERE source_key=p_source AND content=p_content AND created_at>now()-interval '10 minutes' LIMIT 1;
 IF FOUND THEN RETURN jsonb_build_object('number',n,'duplicate',true); END IF;
 IF (SELECT count(*) FROM qa_contract.orders WHERE source_key=p_source AND created_at>now()-interval '1 hour')>=5 OR
    (SELECT count(*) FROM qa_contract.orders WHERE created_at>now()-interval '1 hour')>=60
 THEN RETURN jsonb_build_object('limited',true); END IF;
 INSERT INTO qa_contract.orders(request_id,source_key,content) VALUES(p_id,p_source,p_content) RETURNING number INTO n;
 RETURN jsonb_build_object('number',n,'duplicate',false);
END $$;
REVOKE EXECUTE ON FUNCTION qa_contract.accept_fixture(uuid,text,text) FROM PUBLIC,qa_anon,qa_authenticated;
