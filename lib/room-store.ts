import { mkdir, readFile, rename, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { AppError } from "./errors.ts";
import type { Room } from "./types.ts";

type StoreState = { queue: Promise<unknown> };
const globalStore = globalThis as typeof globalThis & {
  __roomStore?: StoreState;
};
const state = (globalStore.__roomStore ??= { queue: Promise.resolve() });
function filePath() {
  return path.join(
    process.env.ROOM_DATA_DIR || path.join(process.cwd(), "data"),
    "rooms.json",
  );
}
async function readStore(): Promise<Record<string, Room>> {
  try {
    const data = JSON.parse(await readFile(filePath(), "utf8"));
    if (
      data.version !== 1 ||
      !data.rooms ||
      typeof data.rooms !== "object" ||
      Array.isArray(data.rooms)
    )
      throw new Error("Invalid room store");
    return data.rooms;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw new AppError(
      "Room storage could not be read. Your saved data has not been overwritten.",
      500,
    );
  }
}
export async function getRoom(accountId: string): Promise<Room | null> {
  await state.queue.catch(() => undefined);
  return (await readStore())[accountId] ?? null;
}
export async function saveRoom(
  room: Room,
  expectedRevision: number,
): Promise<Room> {
  const work = state.queue
    .catch(() => undefined)
    .then(async () => {
      const rooms = await readStore();
      if ((rooms[room.accountId]?.revision ?? 0) !== expectedRevision) {
        throw new AppError(
          "This room changed in another tab. Reload the page before saving again.",
          409,
        );
      }
      const saved = { ...room, revision: expectedRevision + 1 };
      rooms[room.accountId] = saved;
      const file = filePath();
      await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
      const temp = `${file}.${randomUUID()}.tmp`;
      try {
        await writeFile(temp, JSON.stringify({ version: 1, rooms }, null, 2), {
          mode: 0o600,
          flag: "wx",
        });
        await rename(temp, file);
      } catch {
        await unlink(temp).catch(() => undefined);
        throw new AppError(
          "The room could not be saved to disk. Please try again.",
          500,
        );
      }
      return saved;
    });
  state.queue = work;
  return work;
}
