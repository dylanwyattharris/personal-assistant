"use client";

import { useConversation } from "@elevenlabs/react";
import { useState, useCallback } from "react";

export default function AriaAssistant() {
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const conversation = useConversation({
    onConnect: () => {
      setIsStarting(false);
      setError(null);
    },
    onDisconnect: () => {
      setIsStarting(false);
    },
    onError: (message: string) => {
      setError(message);
      setIsStarting(false);
    },
  });

  const isConnected = conversation.status === "connected";
  const isLoading = isStarting || conversation.status === "connecting";

  const handleStart = useCallback(async () => {
    setError(null);
    setIsStarting(true);
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      const res = await fetch("/api/conversation-token");
      if (!res.ok) throw new Error("Server error getting conversation token");
      const { token, error: tokenError } = await res.json();
      if (tokenError) throw new Error(tokenError);
      conversation.startSession({ conversationToken: token });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to start conversation";
      setError(message);
      setIsStarting(false);
    }
  }, [conversation]);

  const handleStop = useCallback(() => {
    conversation.endSession();
  }, [conversation]);

  const orbState =
    isConnected && conversation.isSpeaking
      ? "speaking"
      : isConnected
      ? "listening"
      : isLoading
      ? "connecting"
      : "idle";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#070710] text-white gap-14 px-4">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-5xl font-extralight tracking-[0.3em] text-white/90 mb-2">ARIA</h1>
        <p className="text-xs text-white/30 tracking-[0.25em] uppercase">Personal Assistant</p>
      </div>

      {/* Orb */}
      <div className="relative flex items-center justify-center w-64 h-64">
        {/* Expanding rings when speaking */}
        {orbState === "speaking" && (
          <>
            <div className="absolute inset-8 rounded-full border border-violet-400/40 animate-[ring-expand_1.8s_ease-out_infinite]" />
            <div className="absolute inset-8 rounded-full border border-violet-400/25 animate-[ring-expand_1.8s_ease-out_0.6s_infinite]" />
            <div className="absolute inset-8 rounded-full border border-violet-400/15 animate-[ring-expand_1.8s_ease-out_1.2s_infinite]" />
          </>
        )}

        {/* Subtle ring when listening */}
        {orbState === "listening" && (
          <div className="absolute inset-6 rounded-full border border-indigo-400/20 animate-[ring-expand_3s_ease-out_infinite]" />
        )}

        {/* Core orb */}
        <div
          className={[
            "w-48 h-48 rounded-full relative overflow-hidden transition-all duration-700",
            orbState === "speaking"
              ? "scale-110 shadow-[0_0_90px_rgba(139,92,246,0.55)]"
              : orbState === "listening"
              ? "scale-105 shadow-[0_0_50px_rgba(99,102,241,0.4)]"
              : orbState === "connecting"
              ? "shadow-[0_0_35px_rgba(99,102,241,0.3)]"
              : "shadow-[0_0_20px_rgba(99,102,241,0.12)]",
          ].join(" ")}
          style={{
            animation:
              orbState === "speaking"
                ? "breathe-fast 1.1s ease-in-out infinite"
                : orbState === "listening"
                ? "breathe 3s ease-in-out infinite"
                : orbState === "connecting"
                ? "breathe 1.8s ease-in-out infinite"
                : "none",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-violet-600 to-purple-800" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute top-[20%] left-[20%] w-[45%] h-[40%] rounded-full bg-white/15 blur-2xl" />
          <div className="absolute top-[30%] left-[30%] w-[25%] h-[20%] rounded-full bg-white/20 blur-md" />
        </div>
      </div>

      {/* Status */}
      <div className="h-6 flex items-center justify-center">
        {error ? (
          <p className="text-red-400/80 text-sm text-center max-w-xs">{error}</p>
        ) : (
          <p className="text-white/35 text-xs tracking-[0.2em] uppercase">
            {orbState === "speaking"
              ? "Aria is speaking"
              : orbState === "listening"
              ? "Listening"
              : orbState === "connecting"
              ? "Connecting"
              : "Tap to begin"}
          </p>
        )}
      </div>

      {/* Button */}
      <button
        onClick={isConnected ? handleStop : handleStart}
        disabled={isLoading}
        className={[
          "px-12 py-3.5 rounded-full text-xs tracking-[0.2em] uppercase transition-all duration-300 font-light",
          isConnected
            ? "bg-white/8 text-white/60 hover:bg-white/15 border border-white/15 hover:border-white/25"
            : isLoading
            ? "bg-violet-800/20 text-white/25 cursor-not-allowed border border-violet-700/20"
            : "bg-violet-600 text-white hover:bg-violet-500 shadow-[0_0_35px_rgba(139,92,246,0.35)] hover:shadow-[0_0_50px_rgba(139,92,246,0.55)] active:scale-95",
        ].join(" ")}
      >
        {isConnected ? "End conversation" : isLoading ? "Please wait…" : "Start conversation"}
      </button>
    </div>
  );
}
