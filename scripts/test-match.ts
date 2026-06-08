import "dotenv/config";
import { getMatchById } from "../actions/catalog";
import { prisma } from "../lib/prisma";

async function test() {
  const match = await prisma.match.findFirst();
  if (!match) {
    console.log("No matches found");
    return;
  }
  console.log("Testing with match ID:", match.id);
  const res = await getMatchById(match.id);
  console.log("Result success:", res.success);
  if (!res.success) console.log("Error:", res.error);
}

test().catch(console.error).finally();

