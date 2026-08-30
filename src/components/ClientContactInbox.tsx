import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import { ContactThread, ContactMessage } from "../types";
import { 
  fetchContactThreadsForClient, 
  fetchContactMessages, 
  sendContactMessage 
} from "../lib/db";
import { motion } from "motion/react";
import { 
  MessageSquare, 
  Send, 
  User, 
  Building2, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Tag, 
  Loader2,
  Mail,
  ArrowLeft
} from "lucide-react";

interface ClientContactInboxProps {
  clientUser: any;
}

export default function ClientContactInbox({ clientUser }: ClientContactInboxProps) {
  const [threads, setThreads] = useState<ContactThread[]>([]);
  const [selectedThread, setSelectedThread] = useState<ContactThread | null>(null);
  const [messages, setMessages] = useState<(ContactMessage & { sender?: any })[]>([]);
  
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const selectedThreadRef = useRef<string | null>(null);

  useEffect(() => {
    selectedThreadRef.current = selectedThread ? selectedThread.id : null;
  }, [selectedThread]);

  const clientUid = clientUser?.uid || clientUser?.id;

  // 1. Fetch Client Threads
  const loadThreads = async (silent = false) => {
    if (!clientUid) return;
    if (!silent) setLoadingThreads(true);
    try {
      const data = await fetchContactThreadsForClient(clientUid);
      setThreads(data);

      if (selectedThreadRef.current) {
        const freshSelected = data.find(t => t.id === selectedThreadRef.current);
        if (freshSelected) {
          setSelectedThread(freshSelected);
        }
      } else if (data.length > 0 && !selectedThread) {
        setSelectedThread(data[0]);
      }
    } catch (err) {
      console.error("Error fetching client contact threads:", err);
    } finally {
      if (!silent) setLoadingThreads(false);
    }
  };

  // 2. Fetch Messages for Selected Thread
  const loadMessages = async (threadId: string, silent = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const msgs = await fetchContactMessages(threadId);
      setMessages(msgs);
    } catch (err) {
      console.error("Error fetching thread messages:", err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadThreads();
  }, [clientUid]);

  useEffect(() => {
    if (selectedThread) {
      loadMessages(selectedThread.id);
    } else {
      setMessages([]);
    }
  }, [selectedThread?.id]);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // 3. Realtime Subscriptions for Client Portal
  useEffect(() => {
    if (!clientUid) return;
    let isMounted = true;

    // Listen for thread updates for this client
    const threadChannel = supabase
      .channel(`client_contact_threads_${clientUid}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "contact_threads", filter: `client_id=eq.${clientUid}` }, () => {
        if (isMounted) loadThreads(true);
      })
      .subscribe();

    // Listen for messages updates
    const messageChannel = supabase
      .channel(`client_contact_messages_${clientUid}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "contact_messages" }, (payload) => {
        if (isMounted) {
          const newMsg = payload.new as ContactMessage;
          if (newMsg && selectedThreadRef.current && newMsg.thread_id === selectedThreadRef.current) {
            loadMessages(selectedThreadRef.current, true);
          }
          loadThreads(true);
        }
      })
      .subscribe();

    return () => {
      isMounted = false;
      threadChannel.unsubscribe();
      messageChannel.unsubscribe();
    };
  }, [clientUid]);

  // Send message handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim() || sendingReply) return;

    setSendingReply(true);
    setStatusMsg(null);

    try {
      const res = await sendContactMessage(selectedThread.id, clientUid, "client", replyText);
      if (res.success) {
        setReplyText("");
        await loadMessages(selectedThread.id, true);
        await loadThreads(true);
      } else {
        setStatusMsg({ type: "error", text: res.error || "Failed to send message." });
      }
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "Failed to send message." });
    } finally {
      setSendingReply(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "open":
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">OPEN</span>;
      case "in_progress":
        return <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded font-semibold">IN PROGRESS</span>;
      case "resolved":
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded font-semibold">RESOLVED</span>;
      case "closed":
        return <span className="bg-white/10 text-text-muted border border-white/10 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">CLOSED</span>;
      default:
        return <span className="bg-white/10 text-text-muted border border-white/10 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">{status}</span>;
    }
  };

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return "";
    return new Date(isoStr).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {statusMsg && (
        <div className={`p-3 rounded border text-xs font-sans flex items-center gap-2 ${
          statusMsg.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
            : "bg-red-500/10 border-red-500/20 text-red-400"
        }`}>
          {statusMsg.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Client's Thread List */}
        <div className={`lg:col-span-5 flex flex-col gap-3 ${selectedThread ? "hidden lg:flex" : "flex"}`}>
          <div className="bg-[#111115] border border-white/10 p-4 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-accent" />
              <h3 className="font-display text-sm font-bold text-white">Your Inquiry Threads</h3>
            </div>
            <button
              onClick={() => loadThreads()}
              className="p-1 text-text-muted hover:text-white transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingThreads ? "animate-spin text-accent" : ""}`} />
            </button>
          </div>

          <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto pr-1">
            {loadingThreads ? (
              <div className="p-8 text-center text-text-muted border border-white/5 rounded-lg flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 text-accent animate-spin" />
                <span className="font-mono text-[10px] uppercase">Loading your threads...</span>
              </div>
            ) : threads.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/10 rounded-lg flex flex-col items-center gap-2">
                <MessageSquare className="w-6 h-6 text-text-muted/40" />
                <p className="font-sans text-xs text-text-muted">You haven't submitted any inquiry threads yet.</p>
              </div>
            ) : (
              threads.map(t => {
                const isSelected = selectedThread?.id === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedThread(t)}
                    className={`text-left p-4 rounded-lg border transition-all cursor-pointer flex flex-col gap-1.5 ${
                      isSelected 
                        ? "bg-accent/10 border-accent text-white" 
                        : "bg-[#111115]/60 border-white/5 hover:border-white/15"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-white truncate">{t.subject}</span>
                      {getStatusBadge(t.status)}
                    </div>
                    <div className="flex items-center justify-between font-mono text-[9px] text-text-muted mt-1">
                      <span>{t.project_type}</span>
                      <span>{formatDate(t.last_message_at || t.created_at)}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Thread Conversation */}
        <div className={`lg:col-span-7 flex flex-col gap-3 ${!selectedThread ? "hidden lg:flex" : "flex"}`}>
          {selectedThread ? (
            <div className="bg-[#111115] border border-white/10 rounded-lg flex flex-col h-[550px] overflow-hidden">
              {/* Header */}
              <div className="p-4 border-b border-white/10 bg-white/[0.02] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setSelectedThread(null)}
                    className="lg:hidden flex items-center gap-1 font-mono text-[10px] text-accent uppercase mb-1"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Back to List
                  </button>
                  <span className="font-mono text-[10px] text-text-muted uppercase">Project: {selectedThread.project_type}</span>
                  {getStatusBadge(selectedThread.status)}
                </div>
                <h4 className="font-display text-sm font-bold text-white">{selectedThread.subject}</h4>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                {loadingMessages ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-text-muted font-mono text-xs">
                    <Loader2 className="w-5 h-5 text-accent animate-spin" />
                    <span>Loading messages...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-text-muted font-sans text-xs">
                    <span>No messages in this inquiry thread yet.</span>
                  </div>
                ) : (
                  messages.map(m => {
                    const isClient = m.sender_role === "client";
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col max-w-[85%] ${isClient ? "ml-auto items-end" : "mr-auto items-start"}`}
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className={`font-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            isClient 
                              ? "bg-accent/20 text-accent border border-accent/30" 
                              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold"
                          }`}>
                            {isClient ? "You" : "Muhammad Saim & Faiz Rasool (Studio Admin)"}
                          </span>
                          <span className="font-mono text-[8px] text-text-muted">{formatDate(m.created_at)}</span>
                        </div>

                        <div className={`p-3.5 rounded-lg text-xs leading-relaxed font-sans whitespace-pre-wrap border ${
                          isClient 
                            ? "bg-accent/20 border-accent/30 text-white rounded-tr-none" 
                            : "bg-surface-elevated border-emerald-500/20 text-white rounded-tl-none"
                        }`}>
                          {m.message}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input box */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-white/10 bg-white/[0.02] flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type message to studio founders..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-accent"
                />
                <button
                  type="submit"
                  disabled={sendingReply || !replyText.trim()}
                  className="bg-accent text-white hover:bg-accent/80 disabled:opacity-50 px-4 py-2 rounded-lg font-mono text-[10px] uppercase font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  {sendingReply ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                </button>
              </form>
            </div>
          ) : (
            <div className="border border-dashed border-white/10 bg-[#111115]/30 rounded-lg p-12 text-center flex flex-col items-center justify-center gap-2 h-[550px]">
              <MessageSquare className="w-8 h-8 text-white/20" />
              <p className="font-sans text-xs text-text-muted">Select an inquiry thread on the left to view messages and replies.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
