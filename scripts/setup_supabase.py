#!/usr/bin/env python3
"""Apply this checkout's migrations through the Supabase Management API.

Credentials come from SUPABASE_ACCESS_TOKEN or an interactive hidden prompt.
No credentials are accepted as command-line arguments or written to disk.
"""
import argparse
import getpass
import json
import os
from pathlib import Path
import re
import sys
import urllib.error
import urllib.request

PROJECT_REF = 'qfbimmkymgdpwwtorekq'
BASE = f'https://api.supabase.com/v1/projects/{PROJECT_REF}'
ROOT = Path(__file__).resolve().parents[1]
TABLES = ['admin_users', 'cars', 'ownership_claims', 'customer_vehicles', 'bookings', 'service_history', 'chat_limits']


def literal(value):
    return "'" + value.replace("'", "''") + "'"


def request(token, path, payload=None):
    req = urllib.request.Request(
        BASE + path,
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'},
        method='POST' if payload is not None else 'GET',
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        body = error.read().decode(errors='replace').replace(token, '[redacted]')
        raise RuntimeError(f'Supabase returned HTTP {error.code}: {body[:1200]}') from None
    except urllib.error.URLError as error:
        raise RuntimeError(f'Cannot reach Supabase Management API: {error.reason}') from None


def query(token, sql):
    data = request(token, '/database/query', {'query': sql})
    if not isinstance(data, list):
        raise RuntimeError('Unexpected SQL API response; no success assumed.')
    return data


def state(token):
    names = ','.join(literal(name) for name in TABLES)
    rows = query(token, f"select tablename, rowsecurity from pg_tables where schemaname='public' and tablename in ({names}) order by tablename")
    history = query(token, "select to_regclass('supabase_migrations.schema_migrations') is not null as present")
    versions = query(token, 'select version from supabase_migrations.schema_migrations') if history[0]['present'] else []
    return rows, {str(row['version']) for row in versions}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Inspect schema and migration history without applying changes')
    args = parser.parse_args()
    token = os.environ.get('SUPABASE_ACCESS_TOKEN')
    if not token:
        if not sys.stdin.isatty():
            raise RuntimeError('Set SUPABASE_ACCESS_TOKEN securely or run interactively for a hidden prompt.')
        token = getpass.getpass('Supabase access token (hidden): ').strip()
    if not token:
        raise RuntimeError('No access token supplied.')
    project = request(token, '')
    if project.get('id') != PROJECT_REF and project.get('ref') != PROJECT_REF:
        raise RuntimeError('Project identity could not be verified; refusing to modify the database.')
    print('Verified project:', PROJECT_REF, '| status:', project.get('status', 'unknown'))
    tables, versions = state(token)
    migrations = []
    for path in sorted((ROOT / 'supabase/migrations').glob('*.sql')):
        match = re.fullmatch(r'(\d+)_(.+)\.sql', path.name)
        if not match:
            raise RuntimeError(f'Unexpected migration filename: {path.name}')
        migrations.append((match[1], match[2], path.read_text()))
    pending = [migration for migration in migrations if migration[0] not in versions]
    print('Existing application tables:', ', '.join(row['tablename'] for row in tables) or 'none')
    print('Pending migration versions:', ', '.join(migration[0] for migration in pending) or 'none')
    if args.check:
        return
    if tables and migrations[0][0] not in versions:
        raise RuntimeError('Application tables already exist without this migration history. Inspect them before proceeding; no overwrite or reset performed.')
    if pending:
        statements = [
            'BEGIN;',
            'CREATE SCHEMA IF NOT EXISTS supabase_migrations;',
            'CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (version text PRIMARY KEY, statements text[], name text);',
        ]
        for version, name, sql in pending:
            statements.extend([
                sql,
                f'INSERT INTO supabase_migrations.schema_migrations(version,statements,name) VALUES({literal(version)},ARRAY[{literal(sql)}],{literal(name)});',
            ])
        statements.extend(["NOTIFY pgrst, 'reload schema';", 'COMMIT;'])
        query(token, '\n'.join(statements))
        print('Migration transaction completed.')
    tables, versions = state(token)
    if len(tables) != len(TABLES) or not all(row['rowsecurity'] for row in tables):
        raise RuntimeError('Verification failed: expected application tables with RLS enabled.')
    if any(version not in versions for version, _, _ in migrations):
        raise RuntimeError('Verification failed: missing migration history.')
    storage = query(token, "select id, public, file_size_limit from storage.buckets where id='car-images'")
    if len(storage) != 1 or not storage[0]['public']:
        raise RuntimeError('Verification failed: public car-images bucket missing.')
    print('Verified:', len(tables), 'application tables, RLS enabled, migration history, and car-images bucket.')
    print('No sample cars, customer accounts, or Vercel deployment were created.')


if __name__ == '__main__':
    try:
        main()
    except (RuntimeError, ValueError, KeyError) as error:
        print('Setup stopped:', error, file=sys.stderr)
        sys.exit(1)
