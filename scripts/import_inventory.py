#!/usr/bin/env python3
"""Publish the supplied five-car catalogue and original photos. Never overwrite dealer edits.
Requires SUPABASE_ACCESS_TOKEN from a secure environment binding. No credentials are persisted.
"""
import concurrent.futures
import hashlib
import json
import mimetypes
import os
from pathlib import Path
import urllib.error
import urllib.parse
import urllib.request
import setup_supabase as setup

ROOT = Path(__file__).resolve().parents[1]
PROJECT_URL = 'https://qfbimmkymgdpwwtorekq.supabase.co'


def upload_object(item, storage_key):
    row, relative = item
    file = (ROOT / 'public' / relative.lstrip('/')).resolve()
    if not file.is_relative_to((ROOT / 'public/images/inventory').resolve()):
        raise RuntimeError('Inventory image escaped its expected directory')
    content = file.read_bytes()
    digest = hashlib.sha256(content).hexdigest()
    object_name = row['slug'] + '/' + digest[:12] + '-' + file.name
    encoded = urllib.parse.quote(object_name, safe='/')
    public_url = PROJECT_URL + '/storage/v1/object/public/car-images/' + encoded
    req = urllib.request.Request(PROJECT_URL + '/storage/v1/object/car-images/' + encoded,
        data=content, method='POST', headers={'Authorization': 'Bearer ' + storage_key,
        'apikey': storage_key, 'Content-Type': mimetypes.guess_type(file.name)[0] or 'application/octet-stream',
        'x-upsert': 'false', 'cache-control': '31536000'})
    try:
        with urllib.request.urlopen(req, timeout=45) as response:
            response.read()
    except urllib.error.HTTPError as error:
        if error.code not in (400,409):
            raise RuntimeError('Image upload failed with HTTP ' + str(error.code)) from None
        # Existing immutable objects are accepted only if the actual bytes match.
    with urllib.request.urlopen(public_url, timeout=30) as response:
        if hashlib.sha256(response.read()).hexdigest() != digest:
            raise RuntimeError('Uploaded image checksum verification failed')
    return row['id'], relative, public_url


def main():
    token = os.environ.get('SUPABASE_ACCESS_TOKEN')
    if not token:
        raise RuntimeError('SUPABASE_ACCESS_TOKEN must be supplied securely')
    catalogue = json.loads((ROOT / 'src/lib/inventory.json').read_text())
    if len(catalogue) != 5 or len({row['id'] for row in catalogue}) != 5:
        raise RuntimeError('Expected exactly five distinct vehicle records')
    before = setup.query(token, 'select id,slug from public.cars')
    for existing in before:
        for row in catalogue:
            if existing['slug'] == row['slug'] and existing['id'] != row['id']:
                raise RuntimeError('A dealer listing already uses this slug; reconcile instead of overwriting')
    # Use an existing server key only in memory for the authorised Storage upload.
    keys = setup.request(token, '/api-keys?reveal=true')
    storage_key = next((key.get('api_key') for key in keys if key.get('name') == 'service_role'), None)
    if not storage_key:
        raise RuntimeError('Existing service-role key unavailable for Storage upload')
    tasks = [(row, path) for row in catalogue for path in row['images']]
    uploaded = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for id, original, public in pool.map(lambda item: upload_object(item, storage_key), tasks):
            uploaded[(id, original)] = public
    print('Uploaded and SHA-256 verified', len(uploaded), 'original images.')
    for row in catalogue:
        row['images'] = [uploaded[(row['id'], image)] for image in row['images']]
    columns = list(catalogue[0])
    if not all(set(row) == set(columns) for row in catalogue):
        raise RuntimeError('Inconsistent catalogue fields')
    column_sql = ','.join(columns)
    data = setup.literal(json.dumps(catalogue))
    sql = f'BEGIN; INSERT INTO public.cars({column_sql}) SELECT {column_sql} FROM jsonb_populate_recordset(null::public.cars,{data}::jsonb) ON CONFLICT(id) DO NOTHING; COMMIT;'
    setup.query(token, sql)
    published = setup.query(token, 'select id,brand,model,year,price,price_is_estimate,mileage,jsonb_array_length(to_jsonb(images)) as photos,video_id from public.cars order by year desc')
    ids = {row['id'] for row in published}
    if not {row['id'] for row in catalogue}.issubset(ids):
        raise RuntimeError('Not all uploaded vehicles are present in live inventory')
    print('Live inventory (existing dealer edits are preserved):')
    for row in published:
        print(json.dumps(row))


if __name__ == '__main__':
    main()
