import { publicList } from "../../../../server/api";
import { loadGroups } from "../../../../server/catalogue";

export function GET() {
  return publicList("Groups loaded", async () => ({
    items: (await loadGroups()).map(name => ({ name })),
  }));
}
