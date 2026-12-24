/**
 * Optional standalone seed script for MongoDB Atlas:
 * Run with: MONGODB_URI="your-uri" npm run seed
 */
import { connectMongo } from "../src/lib/mongodb.ts";
import { CrewModel, MemberModel, MoveModel } from "../src/lib/models.ts";
import { buildSeedData } from "../src/lib/seed-data.ts";

async function main() {
  const conn = await connectMongo();
  if (!conn) {
    console.error("Please set MONGODB_URI in your environment before running seed.");
    process.exit(1);
  }

  const seed = buildSeedData();
  await CrewModel.findOneAndUpdate({ id: seed.crew.id }, seed.crew, { upsert: true });
  for (const m of seed.members) {
    await MemberModel.findOneAndUpdate({ id: m.id }, m, { upsert: true });
  }
  for (const mv of seed.moves) {
    await MoveModel.findOneAndUpdate({ id: mv.id }, mv, { upsert: true });
  }

  console.log(`Seeded crew ${seed.crew.code} with ${seed.members.length} members and ${seed.moves.length} moves.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
