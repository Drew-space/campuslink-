// "use client";

// import { useEffect, useState } from "react";
// import {
//   StreamVideo,
//   StreamVideoClient,
//   StreamCall,
//   CallControls,
//   SpeakerLayout,
//   useCall,
//   useCallStateHooks,
// } from "@stream-io/video-react-sdk";
// import { Mic, MicOff, Video, VideoOff, PhoneOff, SkipForward } from "lucide-react";

// interface CallViewProps {
//   callId: string;
//   token: string;
//   userId: string;
//   onNext: () => void;
//   onEnd: () => void;
// }

// function CallUI({ onNext, onEnd }: { onNext: () => void; onEnd: () => void }) {
//   const call = useCall();
//   const { useMicrophoneState, useCameraState, useCallDuration } = useCallStateHooks();
//   const { isMute: isMicMuted, microphone } = useMicrophoneState();
//   const { isMute: isCamMuted, camera } = useCameraState();
//   const duration = useCallDuration();

//   const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

//   return (
//     <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
//       <nav className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
//         <span className="text-white font-medium text-[15px] tracking-tight">
//           campus<span className="text-[#4B7BF5]">link</span>
//         </span>
//         <span className="text-xs text-emerald-400/80 border border-emerald-400/30 bg-emerald-400/[0.06] rounded-full px-3 py-1">
//           ● live
//         </span>
//       </nav>

//       <div className="flex-1 relative overflow-hidden bg-[#111]">
//         <SpeakerLayout participantsBarPosition="bottom" />
//       </div>

//       <div className="text-center text-white/25 text-xs pt-2 pb-1">
//         {fmt(duration ?? 0)}
//       </div>

//       <div className="bg-[#0d0d0d] border-t border-white/[0.06] px-4 py-3 flex items-center gap-2.5">
//         <button
//           onClick={() => (isMicMuted ? microphone.enable() : microphone.disable())}
//           className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all ${
//             isMicMuted
//               ? "bg-red-500/15 border-red-500/30 text-red-400"
//               : "bg-white/[0.06] border-white/10 text-white/70"
//           }`}
//           aria-label="Toggle mic"
//         >
//           {isMicMuted ? <MicOff size={18} /> : <Mic size={18} />}
//         </button>

//         <button
//           onClick={() => (isCamMuted ? camera.enable() : camera.disable())}
//           className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all ${
//             isCamMuted
//               ? "bg-red-500/15 border-red-500/30 text-red-400"
//               : "bg-white/[0.06] border-white/10 text-white/70"
//           }`}
//           aria-label="Toggle camera"
//         >
//           {isCamMuted ? <VideoOff size={18} /> : <Video size={18} />}
//         </button>

//         <button
//           onClick={onNext}
//           className="flex-1 bg-[#4B7BF5] hover:bg-[#3a6ae0] active:scale-[0.98] text-white font-medium text-sm rounded-xl py-3 flex items-center justify-center gap-2 transition-all"
//         >
//           <SkipForward size={16} />
//           Next person
//         </button>

//         <button
//           onClick={async () => {
//             await call?.leave();
//             onEnd();
//           }}
//           className="w-11 h-11 rounded-xl flex items-center justify-center bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-all"
//           aria-label="End call"
//         >
//           <PhoneOff size={18} />
//         </button>
//       </div>

//       <div className="flex border-t border-white/[0.06]">
//         {["explore", "profile", "settings"].map((tab, i) => (
//           <button
//             key={tab}
//             className={`flex-1 py-3 text-[10px] tracking-wide transition-colors ${
//               i === 0 ? "text-[#4B7BF5]" : "text-white/25"
//             }`}
//           >
//             {tab}
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// }

// export function CallView({ callId, token, userId, onNext, onEnd }: CallViewProps) {
//   const [client, setClient] = useState<StreamVideoClient | null>(null);
//   const [call, setCall] = useState<ReturnType<StreamVideoClient["call"]> | null>(null);

//   useEffect(() => {
//     const _client = new StreamVideoClient({
//       apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
//       user: { id: userId },
//       token,
//     });

//     const _call = _client.call("default", callId);
//     _call.join({ create: true });

//     setClient(_client);
//     setCall(_call);

//     return () => {
//       _call.leave().catch(console.error);
//       _client.disconnectUser().catch(console.error);
//     };
//   }, [callId, token, userId]);

//   if (!client || !call) {
//     return (
//       <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
//         <div className="text-white/40 text-sm">Connecting…</div>
//       </div>
//     );
//   }

//   return (
//     <StreamVideo client={client}>
//       <StreamCall call={call}>
//         <CallUI onNext={onNext} onEnd={onEnd} />
//       </StreamCall>
//     </StreamVideo>
//   );
// }

"use client";

import { useEffect, useState } from "react";
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  SpeakerLayout,
  useCall,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  SkipForward,
} from "lucide-react";

interface CallViewProps {
  callId: string;
  token: string;
  userId: string;
  onNext: () => void;
  onEnd: () => void;
}

function CallUI({ onNext, onEnd }: { onNext: () => void; onEnd: () => void }) {
  const call = useCall();
  const { useMicrophoneState, useCameraState } = useCallStateHooks();
  const { isMute: isMicMuted, microphone } = useMicrophoneState();
  const { isMute: isCamMuted, camera } = useCameraState();
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const fmt = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col">
      <nav className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] flex-shrink-0">
        <span className="text-white font-medium text-[15px] tracking-tight">
          campus<span className="text-[#4B7BF5]">link</span>
        </span>
        <span className="text-xs text-emerald-400/80 border border-emerald-400/30 bg-emerald-400/[0.06] rounded-full px-3 py-1">
          ● live
        </span>
      </nav>

      <div className="flex-1 relative overflow-hidden bg-[#111]">
        <SpeakerLayout participantsBarPosition="bottom" />
      </div>

      <div className="text-center text-white/25 text-xs pt-2 pb-1">
        {fmt(secs)}
      </div>

      <div className="bg-[#0d0d0d] border-t border-white/[0.06] px-4 py-3 flex items-center gap-2.5">
        <button
          onClick={() =>
            isMicMuted ? microphone.enable() : microphone.disable()
          }
          className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all ${
            isMicMuted
              ? "bg-red-500/15 border-red-500/30 text-red-400"
              : "bg-white/[0.06] border-white/10 text-white/70"
          }`}
          aria-label="Toggle mic"
        >
          {isMicMuted ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <button
          onClick={() => (isCamMuted ? camera.enable() : camera.disable())}
          className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all ${
            isCamMuted
              ? "bg-red-500/15 border-red-500/30 text-red-400"
              : "bg-white/[0.06] border-white/10 text-white/70"
          }`}
          aria-label="Toggle camera"
        >
          {isCamMuted ? <VideoOff size={18} /> : <Video size={18} />}
        </button>

        <button
          onClick={onNext}
          className="flex-1 bg-[#4B7BF5] hover:bg-[#3a6ae0] active:scale-[0.98] text-white font-medium text-sm rounded-xl py-3 flex items-center justify-center gap-2 transition-all"
        >
          <SkipForward size={16} />
          Next person
        </button>

        <button
          onClick={async () => {
            await call?.leave();
            onEnd();
          }}
          className="w-11 h-11 rounded-xl flex items-center justify-center bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-all"
          aria-label="End call"
        >
          <PhoneOff size={18} />
        </button>
      </div>

      <div className="flex border-t border-white/[0.06]">
        {["explore", "profile", "settings"].map((tab, i) => (
          <button
            key={tab}
            className={`flex-1 py-3 text-[10px] tracking-wide transition-colors ${
              i === 0 ? "text-[#4B7BF5]" : "text-white/25"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

export function CallView({
  callId,
  token,
  userId,
  onNext,
  onEnd,
}: CallViewProps) {
  const [client, setClient] = useState<StreamVideoClient | null>(null);
  const [call, setCall] = useState<ReturnType<
    StreamVideoClient["call"]
  > | null>(null);

  useEffect(() => {
    const _client = new StreamVideoClient({
      apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
      user: { id: userId },
      token,
    });

    const _call = _client.call("default", callId);
    _call.join({ create: true });

    setClient(_client);
    setCall(_call);

    return () => {
      _call.leave().catch(console.error);
      _client.disconnectUser().catch(console.error);
    };
  }, [callId, token, userId]);

  if (!client || !call) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-white/40 text-sm">Connecting…</div>
      </div>
    );
  }

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <CallUI onNext={onNext} onEnd={onEnd} />
      </StreamCall>
    </StreamVideo>
  );
}
