// Démo locale IA CAMP CI, sur une petite base PostgreSQL lancée par Prisma
// sur ce PC (« prisma dev »), séparée de Supabase. Aucun mot de passe à fournir.
//
//   npm run demo:setup   démarre la base de démo, la vide et la remplit
//   npm run demo         lance le site sur http://localhost:3000 avec cette base
//   npm run demo:stop    arrête la base de démo
//
// Le script refuse toute base qui n'est pas locale : il ne peut pas toucher Supabase.
import { spawn } from "node:child_process";
import { randomBytes, randomUUID, scrypt } from "node:crypto";
import { promisify } from "node:util";
import pg from "pg";

const SERVER_NAME = "iacamci-demo";

// Identifiants de démo : valables uniquement dans la base locale de démo.
const DEMO_ACCOUNTS = {
  admin: {
    name: "Admin Démo",
    email: "admin@iacamci.test",
    password: "demo-admin-iacamci",
  },
  member: {
    name: "Membre Démo",
    email: "membre@iacamci.test",
    password: "demo-membre-iacamci",
  },
};

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function run(command, args, { env = {}, capture = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env: { ...process.env, ...env },
      shell: process.platform === "win32",
      stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
    });
    let output = "";
    child.stdout?.on("data", (chunk) => {
      output += chunk;
    });
    child.on("exit", (code) =>
      code === 0
        ? resolve(output)
        : reject(new Error(`${command} ${args.join(" ")} a échoué (code ${code})`)),
    );
    child.on("error", reject);
  });
}

/** Starts (or reuses) the local Prisma Postgres server and returns its URL. */
async function startDemoDatabase() {
  const output = await run("npx", ["prisma", "dev", "--name", SERVER_NAME, "--detach"], {
    capture: true,
  });
  const match = output.match(/postgres(?:ql)?:\/\/\S+/);
  if (!match) {
    fail("Impossible de démarrer la base de démo locale (prisma dev).");
  }
  const url = new URL(match[0]);
  if (!LOCAL_HOSTS.has(url.hostname)) {
    fail(`Refusé : la base de démo n'est pas locale (hôte : ${url.hostname}).`);
  }
  return url.toString();
}

const scryptAsync = promisify(scrypt);
async function hashPassword(password) {
  // Même format que src/lib/password.ts.
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64, {
    N: 32_768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function resetSchema(url) {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("DROP SCHEMA IF EXISTS public CASCADE");
  await client.query("CREATE SCHEMA public");
  await client.end();
}

async function seed(url) {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("BEGIN");

  const insertUser = async ({ name, email, password, category = "STUDENT", createdDaysAgo = 30 }) => {
    const id = randomUUID();
    await client.query(
      `INSERT INTO "User" (id, name, email, "passwordHash", category, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $6)`,
      [id, name, email, password ? await hashPassword(password) : null, category, daysAgo(createdDaysAgo)],
    );
    return id;
  };

  const adminId = await insertUser({ ...DEMO_ACCOUNTS.admin, category: "OTHER", createdDaysAgo: 60 });
  await client.query(
    `INSERT INTO "UserRole" (id, "userId", role) VALUES ($1, $2, 'ADMIN')`,
    [randomUUID(), adminId],
  );
  await insertUser({ ...DEMO_ACCOUNTS.member, createdDaysAgo: 2 });

  const categories = {};
  for (const [slug, name, fee, description] of [
    ["etudiant", "Étudiant", 0, "Exemple de démo : élèves et étudiants. Adhésion gratuite."],
    ["professionnel", "Professionnel", 25000, "Exemple de démo : salariés, indépendants et formateurs."],
    ["entreprise", "Entreprise partenaire", 150000, "Exemple de démo : entreprises et institutions partenaires."],
  ]) {
    const id = randomUUID();
    await client.query(
      `INSERT INTO "MembershipCategory" (id, name, slug, description, "feeXof", "durationMonths", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, 12, now())`,
      [id, name, slug, description, fee],
    );
    categories[slug] = { id, fee };
  }

  const applicants = [
    {
      name: "Awa Koné", email: "awa.kone@iacamci.test", category: "etudiant", status: "SUBMITTED", days: 1,
      organization: "INP-HB Yamoussoukro",
      motivation: "Étudiante en informatique, je veux apprendre l’apprentissage automatique en pratique et participer aux projets BUILD avec d’autres étudiants.",
    },
    {
      name: "Yao Kouassi", email: "yao.kouassi@iacamci.test", category: "professionnel", status: "UNDER_REVIEW", days: 4,
      organization: "Agence numérique Kouassi",
      motivation: "Développeur web depuis six ans, je souhaite intégrer l’IA dans les produits de mes clients et partager mon expérience avec la communauté.",
    },
    {
      name: "Fatou Traoré", email: "fatou.traore@iacamci.test", category: "entreprise", status: "ON_HOLD", days: 9,
      organization: "Traoré Agro Services",
      motivation: "Notre entreprise agricole cherche des talents pour analyser des données de récolte. Nous voulons proposer des stages et soutenir les ateliers.",
      note: "Nous attendons la présentation de votre projet de partenariat avant de décider.",
    },
    {
      name: "Ibrahim Diallo", email: "ibrahim.diallo@iacamci.test", category: "etudiant", status: "ACCEPTED", days: 20,
      organization: "Université de Bouaké",
      motivation: "Je prépare un mémoire sur la reconnaissance vocale en langues locales et je cherche des mentors et une équipe pour avancer.",
      note: "Bienvenue dans la communauté IA CAMP CI !",
    },
    {
      name: "Marie Bamba", email: "marie.bamba@iacamci.test", category: "professionnel", status: "REJECTED", days: 15,
      organization: null,
      motivation: "Je veux découvrir l’intelligence artificielle et suivre les actualités du domaine, sans projet précis pour l’instant.",
      note: "La catégorie Professionnel demande une activité dans le numérique. Vous pouvez suivre nos événements ouverts au public.",
    },
  ];

  const accountCategory = { etudiant: "STUDENT", professionnel: "PROFESSIONAL", entreprise: "COMPANY" };
  for (const applicant of applicants) {
    const userId = await insertUser({
      name: applicant.name,
      email: applicant.email,
      category: accountCategory[applicant.category],
      createdDaysAgo: applicant.days + 1,
    });
    const category = categories[applicant.category];
    const submittedAt = daysAgo(applicant.days);
    const reviewed = applicant.status !== "SUBMITTED";
    const reviewedAt = reviewed ? daysAgo(Math.max(applicant.days - 2, 0)) : null;
    const applicationId = randomUUID();
    await client.query(
      `INSERT INTO "MembershipApplication"
         (id, "userId", "categoryId", organization, motivation, "privacyAcceptedAt", status,
          "submittedAt", "reviewedAt", "reviewedById", "reviewNote", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $6, $8, $9, $10, $6, now())`,
      [applicationId, userId, category.id, applicant.organization, applicant.motivation, submittedAt,
        applicant.status, reviewedAt, reviewed ? adminId : null, applicant.note ?? null],
    );
    if (applicant.status === "ACCEPTED") {
      const endsAt = new Date(reviewedAt);
      endsAt.setUTCMonth(endsAt.getUTCMonth() + 12);
      await client.query(
        `INSERT INTO "Membership" (id, "userId", "categoryId", "applicationId", status, "feeXof", "startsAt", "endsAt", "updatedAt")
         VALUES ($1, $2, $3, $4, 'ACTIVE', $5, $6, $7, now())`,
        [randomUUID(), userId, category.id, applicationId, category.fee, reviewedAt, endsAt],
      );
    }
  }

  await client.query("COMMIT");
  await client.end();
}

async function setup() {
  console.log("→ Démarrage de la base de démo locale…");
  const url = await startDemoDatabase();
  console.log("→ Remise à zéro des données de démo…");
  await resetSchema(url);
  console.log("→ Création des tables…");
  await run("npx", ["prisma", "migrate", "deploy"], { env: { DATABASE_URL: url, DIRECT_URL: url } });
  console.log("→ Ajout des données de démo…");
  await seed(url);
  console.log(`
✔ Démo prête. Lancez « npm run demo » puis ouvrez http://localhost:3000/connexion
  Les identifiants des comptes de démo sont en haut de scripts/demo.mjs.
`);
}

async function dev() {
  const url = await startDemoDatabase();
  console.log("→ Site de démo (base locale) sur http://localhost:3000");
  await run("npx", ["next", "dev"], { env: { DATABASE_URL: url, DIRECT_URL: url } });
}

async function stop() {
  await run("npx", ["prisma", "dev", "stop", SERVER_NAME]);
  console.log("✔ Base de démo arrêtée.");
}

const commands = { setup, dev, stop };
const command = commands[process.argv[2]];
if (!command) {
  fail("Usage : node scripts/demo.mjs setup|dev|stop");
}
try {
  await command();
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
