// The migration guard, first step of the Vercel build (vercel.json). It writes to the
// build log what the build sees, then stops every build that has no database of its
// own: only production and the dev preview migrate. Its messages are for the owner,
// who reads the build log: they are in French.
import { pathToFileURL } from "node:url";

export function decide(env) {
  const environment = env.VERCEL_ENV ?? "inconnu";
  const branch = env.VERCEL_GIT_COMMIT_REF ?? "inconnue";
  const url = env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL;
  let base = "aucune";
  if (url) {
    try {
      base = new URL(url).hostname.split(".")[0];
    } catch {
      base = "illisible";
    }
  }
  const names = Object.keys(env)
    .filter((name) => /^(PG|POSTGRES|DATABASE|NEON)/.test(name))
    .sort();
  const lines = [
    `garde : environnement ${environment}, branche ${branch}, base ${base}.`,
    `garde : variables de base présentes : ${names.join(", ") || "aucune"}.`,
  ];
  const allowed = environment === "production" || (environment === "preview" && branch === "dev");
  if (allowed === false) {
    return {
      allowed,
      lines,
      reason: `ARRÊT : ce build (environnement ${environment}, branche ${branch}) n'a pas de base à lui : pas de migration, pas de déploiement.`,
    };
  }
  if (url === undefined) {
    return {
      allowed: false,
      lines,
      reason: `ARRÊT : aucune base n'est branchée sur ${environment} : branche la base Neon (kickoff), puis relance le déploiement.`,
    };
  }
  return { allowed, lines, reason: `garde : migration permise (environnement ${environment}, branche ${branch}).` };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { allowed, lines, reason } = decide(process.env);
  for (const line of lines) console.log(line);
  if (allowed) {
    console.log(reason);
  } else {
    console.error(reason);
    process.exit(1);
  }
}
