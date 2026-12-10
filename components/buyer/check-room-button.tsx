"use client";
export function CheckRoomButton() {
  return (
    <button
      className="btn btn-primary"
      onClick={() => window.location.reload()}
    >
      Check again
    </button>
  );
}
