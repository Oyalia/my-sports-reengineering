import { getLeagueById } from "./actions/catalog";
async function test() {
  const result = await getLeagueById("e197b3e6-0c47-4bb3-903f-d9407f8969bb");
  console.log(JSON.stringify(result, null, 2));
}
test();
