import { db } from "../lib/db";
import { matches } from "../lib/db/schema";
import { ROUND_MATCH_COUNT, ROUNDS } from "../lib/bracket";

async function main() {
  const existing = await db.select({ id: matches.id }).from(matches).limit(1);
  if (existing.length > 0) {
    console.log("Bracket already seeded, skipping.");
    return;
  }

  const rows: { round: (typeof ROUNDS)[number]; slot: number }[] = [];
  for (const round of ROUNDS) {
    for (let slot = 1; slot <= ROUND_MATCH_COUNT[round]; slot++) {
      rows.push({ round, slot });
    }
  }

  await db.insert(matches).values(rows);
  console.log(`Seeded ${rows.length} empty bracket matches.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
