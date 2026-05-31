"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/convex/_generated/api";
import { createStreamCall, generateStreamToken } from "@/lib/stream";
import { nanoid } from "nanoid";

export type MatchState = "idle" | "waiting" | "matched";

export function useMatchmaking() {
  const { user } = useUser();
  const [state, setState] = useState<MatchState>("idle");
  const [streamCallId, setStreamCallId] = useState<string | null>(null);
  const [streamToken, setStreamToken] = useState<string | null>(null);
  const [location, setLocation] = useState("all");
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  const joinPool = useMutation(api.waitingPool.join);
  const leavePool = useMutation(api.waitingPool.leave);
  const findMatch = useMutation(api.waitingPool.findMatch);
  const createSession = useMutation(api.sessions.create);
  const endSession = useMutation(api.sessions.end);

  const session = useQuery(
    api.sessions.getMySession,
    user ? { userId: user.id } : "skip"
  );

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startMatching = useCallback(async () => {
    if (!user) return;

    setState("waiting");

    await joinPool({
      userId: user.id,
      clerkId: user.id,
      name: user.fullName ?? user.username ?? "Student",
      location,
    });

    const token = await generateStreamToken(user.id);
    setStreamToken(token);

    pollRef.current = setInterval(async () => {
      const match = await findMatch({ userId: user.id, location });

      if (!match) return;

      stopPolling();

      const callId = nanoid();

      await createStreamCall(callId, user.id, match.userId);
      await leavePool({ userId: user.id });
      await leavePool({ userId: match.userId });
      await createSession({
        userAId: user.id,
        userBId: match.userId,
        streamCallId: callId,
      });

      setStreamCallId(callId);
      setState("matched");
    }, 2000);
  }, [user, location, joinPool, leavePool, findMatch, createSession, stopPolling]);

  const next = useCallback(async () => {
    if (!user) return;

    stopPolling();

    if (session) {
      await endSession({ sessionId: session._id });
    }

    setStreamCallId(null);
    setState("idle");

    setTimeout(() => startMatching(), 300);
  }, [user, session, endSession, stopPolling, startMatching]);

  const stop = useCallback(async () => {
    if (!user) return;

    stopPolling();

    if (session) {
      await endSession({ sessionId: session._id });
    }

    await leavePool({ userId: user.id });
    setStreamCallId(null);
    setState("idle");
  }, [user, session, endSession, leavePool, stopPolling]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  return {
    state,
    streamCallId,
    streamToken,
    location,
    setLocation,
    startMatching,
    next,
    stop,
  };
}
