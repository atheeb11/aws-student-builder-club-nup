"use client";

import React, { useMemo, useState } from "react";
import { Hash, Megaphone, Search, Send, User } from "lucide-react";
import { formatJakartaDate, useEnterprise } from "@/context/EnterpriseContext";
import { CommitteeAccount, InternalMessage } from "@/types/enterprise";

const CHANNELS = [
  { id: "executive", label: "Executive Channel" },
  { id: "project_innovation", label: "Project & Innovation Team" },
  { id: "technical_learning", label: "Technical & Learning Team" },
  { id: "membership_community", label: "Membership & Community Team" },
  { id: "events_workshop", label: "Events & Workshop Team" },
  { id: "public_relations", label: "Public Relation & Comm Team" },
  { id: "media", label: "Media Team" },
];

export function CommunicationHub({ account }: { account: CommitteeAccount }) {
  const { state, updateState, pushNotification, darkMode } = useEnterprise();
  const [activeChannel, setActiveChannel] = useState<string>(account.teamId);
  const [msgText, setMsgText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const channelMessages = useMemo(() => {
    return state.messages.filter((m) => {
      if (m.channelId !== activeChannel) return false;
      if (
        searchQuery.trim() &&
        !m.text.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [state.messages, activeChannel, searchQuery]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    const msg: InternalMessage = {
      id: `MSG-${Date.now()}`,
      channelId: activeChannel,
      senderId: account.id,
      senderName: account.fullName,
      senderPortrait: account.portraitUrl,
      text: msgText.trim(),
      readBy: [account.id],
      createdAt: new Date().toISOString(),
    };
    updateState((prev) => ({ ...prev, messages: [...prev.messages, msg] }));
    pushNotification(
      "all",
      `New message in ${activeChannel}`,
      `${account.fullName}: ${msg.text.slice(0, 60)}`,
      "announcement"
    );
    setMsgText("");
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/10 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/10 text-[#232F3E]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Channels & Direct Messages */}
      <div className={`lg:col-span-4 rounded-2xl border p-4 space-y-5 ${cardClass}`}>
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-65">
            Operational Team Channels
          </div>
          {CHANNELS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChannel(ch.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                activeChannel === ch.id
                  ? "bg-[#FF9900] text-[#030B17]"
                  : "hover:bg-white/10"
              }`}
            >
              <Hash className="w-3.5 h-3.5" />
              <span className="truncate">{ch.label}</span>
            </button>
          ))}
        </div>

        <div className="space-y-2 pt-3 border-t border-white/10">
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-65">
            Direct Messages
          </div>
          <div className="max-h-56 overflow-y-auto space-y-1">
            {state.committee
              .filter((c) => c.id !== account.id)
              .map((peer) => {
                const dmId = [account.id, peer.id].sort().join(":");
                const channelId = `dm:${dmId}`;
                return (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => setActiveChannel(channelId)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs cursor-pointer ${
                      activeChannel === channelId
                        ? "bg-[#0972D3] text-white"
                        : "hover:bg-white/10"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={peer.portraitUrl}
                      alt={peer.fullName}
                      className="w-6 h-6 rounded-full object-cover object-top"
                    />
                    <span className="truncate font-semibold">{peer.fullName}</span>
                  </button>
                );
              })}
          </div>
        </div>
      </div>

      {/* Chat Stream */}
      <div
        className={`lg:col-span-8 rounded-2xl border flex flex-col h-[560px] ${cardClass}`}
      >
        <div className="p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-sm">
            {activeChannel.startsWith("dm:") ? (
              <User className="w-4 h-4 text-[#00CFFF]" />
            ) : (
              <Megaphone className="w-4 h-4 text-[#FF9900]" />
            )}
            <span>
              {CHANNELS.find((c) => c.id === activeChannel)?.label ||
                "Direct Message"}
            </span>
          </div>
          <div className="relative w-52">
            <Search className="w-3.5 h-3.5 opacity-60 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs ${innerClass}`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {channelMessages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs opacity-65">
              No messages in this channel yet. Start the conversation below.
            </div>
          ) : (
            channelMessages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border flex items-start gap-3 ${innerClass}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.senderPortrait}
                  alt={m.senderName}
                  className="w-8 h-8 rounded-lg object-cover object-top shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">{m.senderName}</span>
                    <span className="text-[10px] opacity-60">
                      {formatJakartaDate(m.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs mt-1 leading-relaxed">{m.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={sendMessage}
          className="p-3 border-t border-white/10 flex items-center gap-2"
        >
          <input
            type="text"
            value={msgText}
            onChange={(e) => setMsgText(e.target.value)}
            placeholder="Write a message or @mention a committee member..."
            className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs ${innerClass}`}
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#FF9900] text-[#030B17] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
