import { forwardRef, useId, useImperativeHandle } from "react";
import { Loader2, Video, VideoOff, WifiOff } from "lucide-react";
import avatarPhoto from "../../assets/enara-avatar-tutor.jpg";
import { useAnamAvatar } from "../hooks/useAnamAvatar.js";

const STATE_LABEL = {
  disconnected: "Avatar off",
  connecting: "Connecting…",
  connected: "Live",
  error: "Connection error",
  unavailable: "Avatar unavailable",
};

/**
 * The Anam avatar is opt-in: it only connects (a live, billed session) when
 * the visitor presses the toggle below. `talk` is exposed via ref so the
 * chat widget can hand it finished RAG answers without owning the Anam
 * session itself.
 */
const AvatarStage = forwardRef(function AvatarStage(_props, ref) {
  const videoElementId = useId().replace(/:/g, "");
  const { state, errorMessage, connect, disconnect, talk } = useAnamAvatar(videoElementId);

  useImperativeHandle(ref, () => ({ talk, isConnected: state === "connected" }), [talk, state]);

  const isLive = state === "connected" || state === "connecting";

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-card border border-white/10 bg-slate-900">
      <img
        src={avatarPhoto}
        alt="ENARA avatar"
        className={`h-full w-full object-cover opacity-90 transition-opacity ${state === "connected" ? "opacity-0" : "opacity-90"}`}
        width={400}
        height={400}
      />
      <video
        id={videoElementId}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity ${state === "connected" ? "opacity-100" : "opacity-0"}`}
        autoPlay
        playsInline
        muted={false}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

      <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 backdrop-blur-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            state === "connected" ? "bg-emerald-500" : state === "connecting" ? "bg-amber-400 animate-pulse" : "bg-slate-400"
          }`}
          aria-hidden="true"
        />
        <span className="font-mono text-[11px] font-semibold text-white">{STATE_LABEL[state]}</span>
      </div>

      <button
        type="button"
        onClick={isLive ? disconnect : connect}
        aria-pressed={isLive}
        aria-label={isLive ? "Turn off live avatar" : "Turn on live avatar"}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-black/60"
      >
        {isLive ? <Video className="h-4 w-4" aria-hidden="true" /> : <VideoOff className="h-4 w-4" aria-hidden="true" />}
      </button>

      {state === "connecting" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-white/80" aria-hidden="true" />
        </div>
      )}

      {(state === "unavailable" || state === "error") && (
        <div className="absolute inset-x-4 bottom-4 flex items-start gap-2 rounded-lg bg-black/60 p-3 text-xs text-white/80 backdrop-blur-sm">
          <WifiOff className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
});

export default AvatarStage;
