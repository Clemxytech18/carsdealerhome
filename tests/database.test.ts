import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
const db = new PGlite();
const customer = '11111111-1111-1111-1111-111111111111',
  other = '22222222-2222-2222-2222-222222222222',
  admin = '33333333-3333-3333-3333-333333333333';
let carId: string, claimId: string, vehicleId: string;
async function as(role: string, id: string, fn: () => Promise<void>) {
  await db.exec(`set role ${role}`);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  try {
    await fn();
  } finally {
    await db.exec('reset role');
  }
}
beforeAll(async () => {
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth,public to anon,authenticated,service_role;grant execute on function auth.uid() to anon,authenticated,service_role;`,
  );
  await db.exec(
    readFileSync('supabase/migrations/202612080001_initial.sql', 'utf8').replace(
      'create extension if not exists pgcrypto;',
      '',
    ),
  );
  await db.exec(readFileSync('supabase/migrations/202612080003_dealer_bootstrap.sql', 'utf8'));
  await db.exec(readFileSync('supabase/migrations/202612080004_unverified_inventory.sql', 'utf8'));
  await db.query('insert into auth.users(id) values($1),($2),($3)', [customer, other, admin]);
  await db.query('insert into public.admin_users values($1)', [admin]);
  const result = await db.query<{ id: string }>(
    `insert into cars(brand,model,year,price,body,engine,fuel,transmission,mileage,seats,color,description) values('BMW','X1',2019,28500,'SUV','2.0L','Petrol','Automatic',42000,5,'White','Test vehicle') returning id`,
  );
  carId = result.rows[0].id;
}, 20000);
afterAll(() => db.close());
describe.sequential('database permissions and ownership lifecycle', () => {
  it('allows anonymous browsing but denies anonymous customer records', async () => {
    await as('anon', '', async () => {
      expect((await db.query('select * from cars')).rows).toHaveLength(1);
      await expect(db.query('select * from bookings')).rejects.toThrow(/permission denied/);
      await expect(db.query('select * from customer_vehicles')).rejects.toThrow(
        /permission denied/,
      );
    });
  });
  it('accepts public bookings without exposing contact details and validates date', async () => {
    await as('anon', '', async () => {
      await db.query(
        `insert into bookings(kind,name,email,preferred_date,preferred_time) values('test-drive','Visitor','visitor@example.com',current_date+7,'Morning (9am–12pm)')`,
      );
      await expect(
        db.query(
          `insert into bookings(kind,name,email,preferred_date,preferred_time) values('test-drive','Visitor','visitor@example.com',current_date-2,'Morning (9am–12pm)')`,
        ),
      ).rejects.toThrow(/future appointment/);
    });
  });
  it('prevents customers from impersonating other users or approving themselves', async () => {
    await as('authenticated', customer, async () => {
      expect((await db.query('select public.is_admin() as admin')).rows[0]).toEqual({
        admin: false,
      });
      await expect(
        db.query('insert into admin_users(user_id) values($1)', [customer]),
      ).rejects.toThrow(/permission denied/);
      await expect(
        db.query(
          `insert into ownership_claims(user_id,car_id,purchase_reference,status) values($1,$2,'fake','approved')`,
          [customer, carId],
        ),
      ).rejects.toThrow(/row-level security/);
      await expect(
        db.query(
          `insert into ownership_claims(user_id,car_id,purchase_reference) values($1,$2,'fake')`,
          [other, carId],
        ),
      ).rejects.toThrow(/row-level security/);
      const c = await db.query<{ id: string }>(
        `insert into ownership_claims(user_id,car_id,purchase_reference) values($1,$2,'INV-100') returning id`,
        [customer, carId],
      );
      claimId = c.rows[0].id;
      await expect(db.query('select public.review_ownership($1,true)', [claimId])).rejects.toThrow(
        /Dealer access/,
      );
    });
  });
  it('allows only the dealer to approve ownership and creates a garage entry', async () => {
    await as('authenticated', admin, async () => {
      await db.query('select public.review_ownership($1,true)', [claimId]);
      const v = await db.query<{ id: string }>('select id from customer_vehicles');
      expect(v.rows).toHaveLength(1);
      vehicleId = v.rows[0].id;
      expect((await db.query('select status from cars')).rows[0]).toEqual({ status: 'sold' });
    });
  });
  it('keeps customer data private and enforces odometer progression', async () => {
    await as('authenticated', other, async () => {
      expect((await db.query('select * from customer_vehicles')).rows).toHaveLength(0);
      expect((await db.query('select * from ownership_claims')).rows).toHaveLength(0);
      await expect(db.query('select public.record_mileage($1,45000)', [vehicleId])).rejects.toThrow(
        /not found/,
      );
    });
    await as('authenticated', customer, async () => {
      expect((await db.query('select * from customer_vehicles')).rows).toHaveLength(1);
      await db.query('select public.record_mileage($1,45000)', [vehicleId]);
      await expect(db.query('select public.record_mileage($1,40000)', [vehicleId])).rejects.toThrow(
        /must not decrease/,
      );
      await expect(
        db.query(
          `select public.complete_service($1,current_date,45000,current_date+180,'Oil change')`,
          [vehicleId],
        ),
      ).rejects.toThrow(/Dealer access/);
    });
  });
  it('records dealer servicing and exposes history only to its customer', async () => {
    await as('authenticated', admin, async () => {
      await db.query(
        `select public.complete_service($1,current_date,45000,current_date+180,'Oil and filter changed')`,
        [vehicleId],
      );
    });
    await as('authenticated', customer, async () => {
      const h = await db.query<{ notes: string }>('select notes from service_history');
      expect(h.rows[0].notes).toBe('Oil and filter changed');
      const v = await db.query<{ last_service_mileage: number; next_service_date: string }>(
        'select last_service_mileage,next_service_date from customer_vehicles',
      );
      expect(v.rows[0].last_service_mileage).toBe(45000);
      expect(v.rows[0].next_service_date).toBeTruthy();
    });
    await as('authenticated', other, async () => {
      expect((await db.query('select * from service_history')).rows).toHaveLength(0);
    });
  });
  it('isolates customer bookings and prevents setting a confirmed status', async () => {
    await as('authenticated', customer, async () => {
      await expect(
        db.query(
          `insert into bookings(user_id,kind,name,email,preferred_date,preferred_time,status) values($1,'test-drive','Test','test@example.com',current_date+7,'Morning (9am–12pm)','confirmed')`,
          [customer],
        ),
      ).rejects.toThrow(/row-level security/);
      expect((await db.query('select * from bookings')).rows).toHaveLength(0);
    });
  });
  it('restricts the paid AI quota to the service role and enforces its hourly cap', async () => {
    await as('anon', '', async () => {
      await expect(db.query("select consume_chat_quota('test')")).rejects.toThrow(
        /permission denied/,
      );
    });
    await as('service_role', '', async () => {
      for (let i = 0; i < 20; i++)
        expect(
          (await db.query<{ allowed: boolean }>("select consume_chat_quota('test') as allowed"))
            .rows[0].allowed,
        ).toBe(true);
      expect(
        (await db.query<{ allowed: boolean }>("select consume_chat_quota('test') as allowed"))
          .rows[0].allowed,
      ).toBe(false);
    });
  });
  it('bootstraps only the verified designated dealer while no administrator exists', async () => {
    await db.exec('begin');
    try {
      await db.exec('delete from public.admin_users');
      await db.exec(
        "insert into auth.users(id,email,email_confirmed_at) values('44444444-4444-4444-4444-444444444444','visitor@example.invalid',now())",
      );
      expect((await db.query('select * from public.admin_users')).rows).toHaveLength(0);
      await db.exec(
        "insert into auth.users(id,email) values('55555555-5555-5555-5555-555555555555','clement@clemxytech.com')",
      );
      expect((await db.query('select * from public.admin_users')).rows).toHaveLength(0);
      await db.exec(
        "update auth.users set email_confirmed_at=now() where id='55555555-5555-5555-5555-555555555555'",
      );
      expect((await db.query('select user_id from public.admin_users')).rows).toEqual([
        { user_id: '55555555-5555-5555-5555-555555555555' },
      ]);
      await db.exec(
        "insert into auth.users(id,email,email_confirmed_at) values('66666666-6666-6666-6666-666666666666','other@example.invalid',now())",
      );
      expect((await db.query('select * from public.admin_users')).rows).toHaveLength(1);
    } finally {
      await db.exec('rollback');
    }
  });
  it('does not approve an ownership claim with an unverified odometer', async () => {
    await db.exec('begin');
    try {
      const vehicle = await db.query<{ id: string }>(
        "insert into cars(brand,model,year,price,body,engine,fuel,transmission,mileage,seats,color,description) values('Test','Unknown mileage',2024,null,'SUV','Unknown','Petrol','Automatic',null,5,'White','Test') returning id",
      );
      const claim = await db.query<{ id: string }>(
        "insert into ownership_claims(user_id,car_id,purchase_reference) values($1,$2,'test') returning id",
        [customer, vehicle.rows[0].id],
      );
      await db.exec('savepoint before_approval');
      await as('authenticated', admin, async () => {
        await expect(
          db.query('select public.review_ownership($1,true)', [claim.rows[0].id]),
        ).rejects.toThrow(/verified vehicle mileage/);
        await db.exec('rollback to savepoint before_approval');
      });
      expect(
        (await db.query('select * from customer_vehicles where car_id=$1', [vehicle.rows[0].id]))
          .rows,
      ).toHaveLength(0);
    } finally {
      await db.exec('rollback');
    }
  });
});
