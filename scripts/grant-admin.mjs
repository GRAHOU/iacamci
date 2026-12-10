// Donne le rôle ADMIN à un compte existant.
// Usage : npm run admin:grant -- adresse@exemple.com
import "dotenv/config";
import pg from "pg";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage : npm run admin:grant -- adresse@exemple.com");
  process.exit(1);
}

const connectionString = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
if (!connectionString) {
  console.error("DATABASE_URL est absent du fichier .env.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  const { rows } = await client.query(
    'SELECT id, name FROM "User" WHERE email = $1',
    [email],
  );
  if (rows.length === 0) {
    console.error(`Aucun compte trouvé pour ${email}. Créez d’abord le compte sur le site.`);
    process.exitCode = 1;
  } else {
    const user = rows[0];
    await client.query("BEGIN");
    const inserted = await client.query(
      `INSERT INTO "UserRole" (id, "userId", role)
       VALUES (gen_random_uuid()::text, $1, 'ADMIN')
       ON CONFLICT ("userId", role) DO NOTHING`,
      [user.id],
    );
    if (inserted.rowCount === 1) {
      await client.query(
        `INSERT INTO "AuditLog" (id, action, "targetType", "targetId", details)
         VALUES (gen_random_uuid()::text, 'user_role.granted', 'User', $1, $2)`,
        [user.id, JSON.stringify({ role: "ADMIN", via: "scripts/grant-admin.mjs" })],
      );
    }
    await client.query("COMMIT");
    console.log(
      inserted.rowCount === 1
        ? `${user.name} (${email}) est maintenant administrateur.`
        : `${user.name} (${email}) était déjà administrateur.`,
    );
  }
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error(`Échec : ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
} finally {
  await client.end();
}
