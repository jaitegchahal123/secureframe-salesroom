"use client";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, FileText, RefreshCw } from "lucide-react";
import type { Content } from "@/lib/types";
import { youtubeEmbed, youtubeId } from "@/lib/format";

export function ResourceViewer({
  content,
  accountId,
}: {
  content: Content;
  accountId: string;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [videoError, setVideoError] = useState(false);
  const [reload, setReload] = useState(0);
  const embed = content.type === "video" ? youtubeEmbed(content.url) : null;
  const documentUrl = `/api/rooms/${accountId}/resources/${content.id}`;
  useEffect(() => {
    if (!embed) return;
    function message(event: MessageEvent) {
      if (
        event.origin !== "https://www.youtube.com" ||
        event.source !== iframe.current?.contentWindow
      )
        return;
      try {
        const data =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        if (data.event === "onError") setVideoError(true);
      } catch {
        /* Ignore unrelated player messages. */
      }
    }
    window.addEventListener("message", message);
    return () => window.removeEventListener("message", message);
  }, [embed]);
  function registerPlayer() {
    const target = iframe.current?.contentWindow;
    if (!target) return;
    target.postMessage(
      JSON.stringify({ event: "listening", id: "room-video" }),
      "https://www.youtube.com",
    );
    target.postMessage(
      JSON.stringify({
        event: "command",
        func: "addEventListener",
        args: ["onError"],
      }),
      "https://www.youtube.com",
    );
  }
  return (
    <div className="resource-viewer">
      {content.type === "video" ? (
        <>
          {embed ? (
            <div className="video-frame">
              <iframe
                ref={iframe}
                key={reload}
                src={embed}
                title={content.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                onLoad={registerPlayer}
              />
            </div>
          ) : (
            <div className="notice notice-error">
              This video URL cannot be embedded.
            </div>
          )}
          {videoError && (
            <div className="notice notice-error" role="alert">
              The video provider could not play this video here. Try opening it
              on YouTube or choose another shared video.
            </div>
          )}
          <div className="viewer-toolbar">
            <span>Sample video from the supplied content library.</span>
            {youtubeId(content.url) && (
              <a
                href={`https://www.youtube.com/watch?v=${youtubeId(content.url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-small"
              >
                Open on YouTube
                <ExternalLink size={13} />
              </a>
            )}
            <button
              className="btn btn-small"
              onClick={() => {
                setVideoError(false);
                setReload(reload + 1);
              }}
            >
              <RefreshCw size={13} />
              Reload player
            </button>
          </div>
          <p className="data-footnote">
            The supplied library uses placeholder videos. The footage may differ
            from the resource title and description.
          </p>
        </>
      ) : (
        <>
          <div className="document-toolbar">
            <span>
              <FileText size={16} />
              PDF document
            </span>
            <a
              className="btn btn-small"
              href={documentUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open document
              <ExternalLink size={13} />
            </a>
          </div>
          <iframe
            className="pdf-frame"
            src={`${documentUrl}#view=FitH`}
            title={content.title}
          />
          <p className="data-footnote">
            If your browser doesn’t display the PDF, use “Open document” above.
          </p>
        </>
      )}
    </div>
  );
}
