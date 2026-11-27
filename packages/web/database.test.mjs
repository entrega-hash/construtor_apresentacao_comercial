import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const migrations = new URL("../../supabase/migrations/", import.meta.url);
const first = readdirSync(migrations).find((entry) => entry.endsWith("_workspace_apresentacoes.sql"));
const setup = `
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable
  as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated, service_role;
create schema storage;
create table storage.buckets (id text primary key, name text, public bool, file_size_limit bigint);
create table storage.objects (bucket_id text, name text);
alter table storage.objects enable row level security;
grant usage on schema storage to authenticated;
grant select, insert on storage.objects to authenticated;
create publication supabase_realtime;
`;
const actorA = "161b0671-b8ac-4afd-b90f-ad061337ec7f";
const actorB = "2de9c147-d81c-4572-8c68-84ab3cb15395";
const worker = "bb9d8798-3fdf-447c-a69e-6a0b84ee7f8d";

test("migração isola organizações, protege campos da fila e conclui a versão", async (context) => {
  const db = new PGlite();
  context.after(() => db.close());
  await db.exec(setup);
  await db.exec(readFileSync(new URL(first, migrations), "utf8"));
  await db.query("insert into auth.users values ($1), ($2)", [actorA, actorB]);
  async function as(role, user = "") {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user]);
    await db.exec("set role " + role);
  }
  await as("authenticated", actorA);
  const { rows: [{ id: workspace }] } = await db.query("select create_presentation_workspace('Equipe A') id");
  const { rows: [{ id: deck }] } = await db.query("insert into presentations(workspace_id,business,title) values ($1,'A','Pitch A') returning id", [workspace]);
  await db.query("insert into storage.objects values ('presentation-inputs',$1)", [`${workspace}/${deck}/source`]);
  await db.query("insert into presentation_jobs(workspace_id,presentation_id,kind,payload) values ($1,$2,'prepare','{}')", [workspace, deck]);
  await assert.rejects(db.query("update presentations set result = '{}' where id = $1", [deck]), /permission denied/);
  await assert.rejects(db.query("select claim_presentation_job($1)", [worker]), /permission denied/);
  await as("authenticated", actorB);
  await db.query("select create_presentation_workspace('Equipe B')");
  assert.deepEqual((await db.query("select id from presentations")).rows, []);
  assert.deepEqual((await db.query("select name from storage.objects")).rows, []);
  await assert.rejects(db.query("insert into storage.objects values ('presentation-inputs',$1)", [`${workspace}/${deck}/cross`]), /row-level security/);
  await assert.rejects(db.query("insert into presentation_jobs(workspace_id,presentation_id,kind,payload) values ($1,$2,'approve','{}')", [workspace, deck]), /row-level security/);
  await as("authenticated", actorA);
  await db.query("insert into workspace_members(workspace_id,user_id,role) values ($1,$2,'viewer')", [workspace, actorB]);
  await as("authenticated", actorB);
  assert.equal((await db.query("select id from presentations")).rows[0].id, deck);
  await assert.rejects(db.query("insert into presentations(workspace_id,business,title) values ($1,'B','Alteração')", [workspace]), /row-level security/);
  await as("service_role");
  const { rows: [job] } = await db.query("select * from claim_presentation_job($1)", [worker]);
  assert.equal(job.presentation_id, deck);
  assert.equal(job.attempts, 1);
  assert.equal((await db.query("select * from claim_presentation_job($1)", [worker])).rows.length, 0);
  assert.equal((await db.query("select finish_presentation_job($1,$2,'ready',$3) ok",
    [job.id, worker, { revision: job.id, count: 14 }])).rows[0].ok, true);
  await as("authenticated", actorA);
  assert.equal((await db.query("select status from presentations where id = $1", [deck])).rows[0].status, "ready");
  assert.equal((await db.query("select id from presentation_versions")).rows[0].id, job.id);
  await as("anon");
  await assert.rejects(db.query("select * from presentations"), /permission denied/);
});
