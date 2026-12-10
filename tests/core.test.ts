import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { youtubeId, youtubeEmbed, dateLabel } from "../lib/format.ts";
import {
  assertAccountAccess,
  validId,
  validateRoomInput,
} from "../lib/validation.ts";
import { getRoom, saveRoom } from "../lib/room-store.ts";
import type { Room } from "../lib/types.ts";

test("YouTube conversion only accepts safe supported hosts and video identifiers", () => {
  assert.equal(
    youtubeId("https://www.youtube.com/watch?v=M7lc1UVf-VE"),
    "M7lc1UVf-VE",
  );
  assert.equal(youtubeId("https://youtu.be/M7lc1UVf-VE"), "M7lc1UVf-VE");
  assert.match(
    youtubeEmbed("https://www.youtube.com/watch?v=M7lc1UVf-VE")!,
    /^https:\/\/www.youtube.com\/embed\//,
  );
  for (const input of [
    "javascript:alert(1)",
    "https://youtube.com.evil.test/watch?v=M7lc1UVf-VE",
    "https://www.youtube.com@evil.test/watch?v=M7lc1UVf-VE",
    "http://youtube.com/watch?v=M7lc1UVf-VE",
    "https://youtube.com/watch?v=../../foo",
    "https://youtube.com:444/watch?v=M7lc1UVf-VE",
  ])
    assert.equal(youtubeId(input), null);
});
test("Account scope requires a verified role and exact buyer account", () => {
  const user = {
    id: "user_test",
    email: "test@example.test",
    name: "Test User",
    role: "buyer" as const,
    account_id: "acc_001",
  };
  assert.doesNotThrow(() => assertAccountAccess(user, "acc_001"));
  assert.throws(() => assertAccountAccess(user, "acc_002"), /access/);
  assert.throws(() =>
    assertAccountAccess({ ...user, account_id: undefined }, "acc_001"),
  );
  assert.doesNotThrow(() =>
    assertAccountAccess({ ...user, role: "rep" }, "acc_002"),
  );
  assert.throws(() => validId("../../etc/passwd", "acc"));
});
const input = {
  opportunityId: "opp_001",
  welcomeMessage: " Welcome ",
  contentIds: ["cnt_011", "cnt_002"],
  published: true,
  milestones: [],
  revision: 0,
};
test("Room input preserves order, strips untrusted fields, and requires selected resources to publish", () => {
  assert.deepEqual(
    validateRoomInput({ ...input, role: "rep", accountId: "acc_002" }),
    { ...input, welcomeMessage: "Welcome" },
  );
  assert.throws(
    () => validateRoomInput({ ...input, contentIds: ["cnt_011", "cnt_011"] }),
    /once/,
  );
  assert.throws(
    () => validateRoomInput({ ...input, contentIds: [] }),
    /at least one/,
  );
  assert.doesNotThrow(() =>
    validateRoomInput({ ...input, published: false, contentIds: [] }),
  );
  assert.throws(() =>
    validateRoomInput({ ...input, welcomeMessage: "x".repeat(601) }),
  );
  assert.throws(() => validateRoomInput({ ...input, revision: -1 }));
});
test("Milestones reject impossible dates and duplicate ids", () => {
  const milestone = {
    id: "test-1",
    title: " Review ",
    dueDate: "2027-01-15",
    completed: false,
  };
  assert.equal(
    validateRoomInput({ ...input, milestones: [milestone] }).milestones[0]
      .title,
    "Review",
  );
  assert.throws(() =>
    validateRoomInput({
      ...input,
      milestones: [{ ...milestone, dueDate: "2027-02-30" }],
    }),
  );
  assert.throws(() =>
    validateRoomInput({ ...input, milestones: [milestone, milestone] }),
  );
});
test("Date-only CRM fields retain their calendar day", () => {
  assert.equal(dateLabel("2027-01-16"), "Jan 16, 2027");
});
test("Atomic room persistence serializes writes, survives a fresh read, rejects stale revisions, and preserves corrupt files", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "salesroom-store-test-"));
  const prior = process.env.ROOM_DATA_DIR;
  process.env.ROOM_DATA_DIR = directory;
  try {
    const base: Room = {
      ...input,
      accountId: "acc_001",
      seller: { id: "test", name: "Test Rep", email: "rep@example.test" },
      updatedAt: "2026-12-09T21:00:00Z",
      publishedAt: "2026-12-09T21:00:00Z",
    };
    assert.equal(await getRoom("acc_001"), null);
    const [a, b] = await Promise.all([
      saveRoom(base, 0),
      saveRoom({ ...base, accountId: "acc_002" }, 0),
    ]);
    assert.equal(a.revision, 1);
    assert.equal(b.revision, 1);
    assert.deepEqual((await getRoom("acc_001"))?.contentIds, input.contentIds);
    const disk = JSON.parse(
      await readFile(path.join(directory, "rooms.json"), "utf8"),
    );
    assert.equal(Object.keys(disk.rooms).length, 2);
    const results = await Promise.allSettled([
      saveRoom({ ...a, welcomeMessage: "First edit" }, 1),
      saveRoom({ ...a, welcomeMessage: "Stale edit" }, 1),
    ]);
    assert.equal(
      results.filter((result) => result.status === "fulfilled").length,
      1,
    );
    assert.equal((await getRoom("acc_001"))?.welcomeMessage, "First edit");
    await writeFile(path.join(directory, "rooms.json"), "broken-json");
    await assert.rejects(saveRoom({ ...a }, 2), /not been overwritten/);
    assert.equal(
      await readFile(path.join(directory, "rooms.json"), "utf8"),
      "broken-json",
    );
  } finally {
    if (prior === undefined) delete process.env.ROOM_DATA_DIR;
    else process.env.ROOM_DATA_DIR = prior;
    await rm(directory, { recursive: true, force: true });
  }
});
