import "dotenv/config";
import { query } from "../db/pool.js";

async function cleanup() {
  await query("begin");

  try {
    const allowedSlugs = ["aujude", "focinhos-de-restinga"];

    await query(`
      update ongs
      set name = 'AuJude'
      where slug = 'aujude'
    `);

    await query(`
      update ongs
      set name = 'Focinhos de Restinga'
      where slug = 'focinhos-de-restinga'
    `);

    await query(`
      delete from pet_media
      where pet_id in (
        select id from pets
        where lower(name) <> 'tobias'
      )
    `);

    await query(`
      delete from favorites
      where pet_id in (
        select id from pets
        where lower(name) <> 'tobias'
      )
    `);

    await query(`
      delete from adoption_documents
      where adoption_request_id in (
        select id from adoption_requests
        where pet_id in (
          select id from pets
          where lower(name) <> 'tobias'
        )
      )
    `);

    await query(`
      delete from adoption_trace_steps
      where adoption_request_id in (
        select id from adoption_requests
        where pet_id in (
          select id from pets
          where lower(name) <> 'tobias'
        )
      )
    `);

    await query(`
      delete from adoption_requests
      where pet_id in (
        select id from pets
        where lower(name) <> 'tobias'
      )
    `);

    await query(`
      delete from pets
      where lower(name) <> 'tobias'
    `);

    await query(
      `
      update users
      set ong_id = null
      where ong_id in (
        select id from ongs
        where slug <> all($1)
      )
      `,
      [allowedSlugs]
    );

    await query(
      `
      delete from volunteer_slots
      where ong_id in (
        select id from ongs
        where slug <> all($1)
      )
      `,
      [allowedSlugs]
    );

    await query(
      `
      delete from donations
      where ong_id in (
        select id from ongs
        where slug <> all($1)
      )
      `,
      [allowedSlugs]
    );

    await query(
      `
      delete from campaigns
      where ong_id in (
        select id from ongs
        where slug <> all($1)
      )
      `,
      [allowedSlugs]
    );

    await query(
      `
      delete from pets
      where ong_id in (
        select id from ongs
        where slug <> all($1)
      )
      `,
      [allowedSlugs]
    );

    await query(
      `
      delete from ongs
      where slug <> all($1)
      `,
      [allowedSlugs]
    );

    await query("commit");

    const ongs = await query("select id, name, slug from ongs order by name");
    const pets = await query("select id, name, slug from pets order by name");
    const users = await query("select full_name, email, role, ong_id from users order by created_at desc");

    console.log("\nONGs finais:");
    console.table(ongs.rows);

    console.log("\nPets finais:");
    console.table(pets.rows);

    console.log("\nUsuários:");
    console.table(users.rows);

    process.exit(0);
  } catch (error) {
    await query("rollback");
    console.error("Erro ao limpar dados:", error);
    process.exit(1);
  }
}

cleanup();