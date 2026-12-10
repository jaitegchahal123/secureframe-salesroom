import { FileText, Play, BookOpen, Files } from "lucide-react";
import type { ContentType } from "@/lib/types";
export function ContentIcon({
  type,
  small = false,
}: {
  type: ContentType;
  small?: boolean;
}) {
  const Icon =
    type === "video"
      ? Play
      : type === "case_study"
        ? BookOpen
        : type === "one_pager"
          ? Files
          : FileText;
  const color =
    type === "video"
      ? "green"
      : type === "case_study"
        ? "purple"
        : type === "one_pager"
          ? "amber"
          : "blue";
  return (
    <span className={`icon-tile icon-${color}${small ? " icon-small" : ""}`}>
      <Icon size={small ? 15 : 20} strokeWidth={1.7} />
    </span>
  );
}
