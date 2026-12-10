import { LockKeyhole } from "lucide-react";
import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";
import { CheckRoomButton } from "./check-room-button";
export function RoomUnavailable() {
  return (
    <div className="unavailable-page">
      <header>
        <Brand />
        <LogoutButton />
      </header>
      <main className="state-page">
        <span className="icon-tile icon-green">
          <LockKeyhole size={23} />
        </span>
        <span className="eyebrow">YOUR SHARED WORKSPACE</span>
        <h1>Your room is being prepared.</h1>
        <p>
          Your account team hasn’t published your room yet. Check back when
          they’ve shared it with you.
        </p>
        <CheckRoomButton />
      </main>
    </div>
  );
}
