import { test } from "node:test";
import assert from "node:assert/strict";
import { groupExists, groupName } from "./group-name.ts";

test("group names are trimmed and must contain 1 to 60 characters", () => {
  assert.equal(groupName.parse("  Home & Garden "), "Home & Garden");
  assert.equal(groupName.parse("a".repeat(60)).length, 60);
  for (const name of ["  ", "a".repeat(61), "a\0b", null])
    assert.equal(groupName.safeParse(name).success, false);
});

test("duplicates ignore case, but a group can change its own capitalization", () => {
  const rows = [{ id: "a", name: "Kitchen" }, { id: "b", name: "Home" }];
  assert.ok(groupExists(rows, groupName.parse(" HOME ")));
  assert.ok(groupExists(rows, "home", "a"));
  assert.equal(groupExists(rows, "HOME", "b"), false);
});
