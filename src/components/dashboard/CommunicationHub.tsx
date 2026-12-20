"use client";

import {useSave} from "./WorkspaceUI";
import React, { useMemo, useState } from "react";
import { Hash, Megaphone, Search, Send, User } from "lucide-react";
import { formatJakartaDate, useEnterprise } from "@/context/EnterpriseContext";
import { CommitteeAccount } from "@/types/enterprise";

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
  const { state, hasPermission, darkMode } = useEnterprise();
  const [activeChannel, setActiveChannel] = useState<string>(account.teamId);
  const [msgText, setMsgText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const channels=CHANNELS.filter(ch=>ch.id===account.teamId||account.accessLevel==="super_admin");
  const peers=state.committee.filter(c=>c.id!==account.id&&c.status==="active");
  const directId=(peer:string)=>"dm:"+[account.id,peer].sort().join(":");
  const changeChannel=(id:string)=>{
    setActiveChannel(id);
    setSearchQuery("");
  };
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

  const save=useSave();
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!msgText.trim())return;
    if(await save.run({op:"message",text:msgText,channelId:activeChannel},""))setMsgText("");
  };

  const cardClass = darkMode
    ? "bg-[#071426] border-white/10 text-white"
    : "bg-white border-[#232F3E]/12 text-[#232F3E]";
  const innerClass = darkMode
    ? "bg-[#030B17] border-white/10 text-white"
    : "bg-[#F3F6F9] border-[#232F3E]/10 text-[#232F3E]";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <label className="club-select-filter ws-channel">
        <span>Conversation</span>
        <select value={activeChannel} onChange={e=>changeChannel(e.target.value)}>
          <optgroup label="Team channels">
            {channels.map(ch=><option key={ch.id} value={ch.id}>{ch.label}</option>)}
          </optgroup>
          {!!peers.length&&<optgroup label="Direct messages">
            {peers.map(peer=><option key={peer.id} value={directId(peer.id)}>{peer.fullName}</option>)}
          </optgroup>}
        </select>
      </label>
      {/* Channels & Direct Messages */}
      <div className={`hidden lg:block lg:col-span-4 rounded-2xl border p-4 space-y-5 ${cardClass}`}>
        <div className="space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider opacity-65">
            Operational Team Channels
          </div>
          {channels.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => changeChannel(ch.id)}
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
            {peers.map((peer) => {
                const channelId = directId(peer.id);
                return (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => changeChannel(channelId)}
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
        className={`ws-chat lg:col-span-8 rounded-2xl border flex flex-col h-[560px] ${cardClass}`}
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
                peers.find(person=>directId(person.id)===activeChannel)?.fullName || "Direct message"}
            </span>
          </div>
          <div className="relative w-52">
            <Search className="w-3.5 h-3.5 opacity-60 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search messages" placeholder="Search messages…"
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs ${innerClass}`}
            />
          </div>
        </div>

        <div key={activeChannel} className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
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
                  <div className="flex flex-wrap items-center justify-between gap-2">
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

        {save.feedback}
        {hasPermission("messages","create")&&<form
          onSubmit={sendMessage}
          className="p-3 border-t border-white/10 flex items-center gap-2"
        >
          <input
            type="text"
            value={msgText}
            onChange={(e) => setMsgText(e.target.value)}
            aria-label="Write a message" placeholder="Write a message" maxLength={3000} disabled={save.saving}
            className={`min-w-0 flex-1 px-3.5 py-2.5 rounded-xl border text-xs ${innerClass}`}
          />
          <button
            type="submit" disabled={save.saving}
            className="px-4 py-2.5 rounded-xl bg-[#FF9900] text-[#030B17] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>}
      </div>
    </div>
  );
}
