import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import { ContactThread, ContactMessage, ContactThreadStatus } from "../types";
import { 
  fetchContactThreadsAll, 
  fetchContactMessages, 
  sendContactMessage, 
  updateContactThreadStatus, 
  updateContactThread, 
  deleteContactThread 
} from "../lib/db";
import { motion, AnimatePresence } from "motion/react";
import { 
  Inbox, 
  Search, 
  Filter, 
  MessageSquare, 
  Send, 
  User, 
  Building2, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  Edit3, 
  RefreshCw, 
  ChevronRight, 
  Tag, 
  Sparkles, 
  X, 
  ArrowLeft,
  Loader2,
  ShieldAlert,
  Mail
} from "lucide-react";



interface AdminContactInboxProps {
  adminUser: any;
  onTriggerStatus?: (type: "success" | "error", text: string) => void;
}

const PROJECT_TYPES = [
  "All Types",
  "Website Development",
  "Software Development",
  "Web Applications",
  "UI/UX Design",
  "Custom Digital Solutions",
  "Other"
];

const STATUS_OPTIONS: { label: string; value: string }[] = [
  { label: "All Statuses", value: "all" },
  { label: "Open", value: "open" },
  { label: "In Progress", value: "in_progress" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" }
];

export default function AdminContactInbox({ adminUser, onTriggerStatus }: AdminContactInboxProps) {
  // Inbox data state
  const [threads, setThreads] = useState<(ContactThread & { client?: any })[]>([]);
  const [selectedThread, setSelectedThread] = useState<(ContactThread & { client?: any }) | null>(null);
  const [messages, setMessages] = useState<(ContactMessage & { sender?: any })[]>([]);
  
  // Loading states
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  // Form & Filter state
  const [replyText, setReplyText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterProjectType, setFilterProjectType] = useState("All Types");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState<"last_activity" | "newest" | "oldest">("last_activity");

  // Thread Edit State
  const [isEditingThread, setIsEditingThread] = useState<ContactThread | null>(null);
  const [editSubject, setEditSubject] = useState("");
  const [editProjectType, setEditProjectType] = useState("");
  const [editCompanyName, setEditCompanyName] = useState("");

  // Thread Delete Confirmation Modal
  const [isDeletingThread, setIsDeletingThread] = useState<ContactThread | null>(null);

  // Status Feedback
  const [localStatus, setLocalStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const selectedThreadRef = useRef<string | null>(null);

  useEffect(() => {
    selectedThreadRef.current = selectedThread ? selectedThread.id : null;
  }, [selectedThread]);

  const triggerStatus = (type: "success" | "error", text: string) => {
    setLocalStatus({ type, text });
    if (onTriggerStatus) onTriggerStatus(type, text);
    setTimeout(() => setLocalStatus(null), 4000);
  };

  // 1. Initial Load of Threads
  const loadThreads = async (silent = false) => {
    if (!silent) setLoadingThreads(true);
    try {
      const data = await fetchContactThreadsAll();
      setThreads(data);

      // If a thread was previously selected, update its reference
      if (selectedThreadRef.current) {
        const updatedSelected = data.find(t => t.id === selectedThreadRef.current);
        if (updatedSelected) {
          setSelectedThread(updatedSelected);
        }
      } else if (data.length > 0 && !selectedThread) {
        // Select first thread on initial desktop render
        setSelectedThread(data[0]);
      }
    } catch (err) {
      console.error("Error loading contact threads:", err);
      triggerStatus("error", "Failed to load contact threads.");
    } finally {
      if (!silent) setLoadingThreads(false);
    }
  };

  // 2. Load Messages for Selected Thread
  const loadMessages = async (threadId: string, silent = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const msgs = await fetchContactMessages(threadId);
      setMessages(msgs);
    } catch (err) {
      console.error("Error loading messages:", err);
      triggerStatus("error", "Failed to load thread messages.");
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    loadThreads();
  }, []);

  useEffect(() => {
    if (selectedThread) {
      loadMessages(selectedThread.id);
    } else {
      setMessages([]);
    }
  }, [selectedThread?.id]);

  // Scroll messages to bottom on new message load
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // 3. Setup Supabase Realtime Subscriptions
  useEffect(() => {
    let isMounted = true;

    // Realtime channel for threads
    const threadChannel = supabase
      .channel("admin_contact_threads_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "contact_threads" }, () => {
        if (isMounted) {
          loadThreads(true);
        }
      })
      .subscribe();

    // Realtime channel for messages
    const messageChannel = supabase
      .channel("admin_contact_messages_realtime")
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
  }, []);

  // 4. Handle Sending Admin Reply
  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedThread || !replyText.trim() || sendingReply) return;

    setSendingReply(true);
    const adminUid = adminUser?.uid || adminUser?.id || "admin";

    try {
      const res = await sendContactMessage(selectedThread.id, adminUid, "admin", replyText);

      if (res.success) {
        setReplyText("");
        triggerStatus("success", "Reply transmitted to client portal.");
        await loadMessages(selectedThread.id, true);
        await loadThreads(true);
      } else {
        triggerStatus("error", res.error || "Failed to transmit reply.");
      }
    } catch (err: any) {
      console.error("Error sending admin reply:", err);
      triggerStatus("error", err.message || "Failed to transmit reply.");
    } finally {
      setSendingReply(false);
    }
  };

  // 5. Handle Status Update
  const handleStatusChange = async (newStatus: ContactThreadStatus) => {
    if (!selectedThread) return;

    try {
      const res = await updateContactThreadStatus(selectedThread.id, newStatus);
      if (res.success) {
        triggerStatus("success", `Thread status updated to ${newStatus.replace("_", " ").toUpperCase()}`);
        setSelectedThread(prev => prev ? { ...prev, status: newStatus } : null);
        await loadThreads(true);
      } else {
        triggerStatus("error", res.error || "Status update failed.");
      }
    } catch (err) {
      triggerStatus("error", "Failed to update status.");
    }
  };

  // 6. Handle Saving Thread Edits
  const handleSaveThreadEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingThread) return;

    try {
      const res = await updateContactThread(isEditingThread.id, {
        subject: editSubject.trim(),
        project_type: editProjectType.trim(),
        company_name: editCompanyName.trim() || null
      });

      if (res.success) {
        triggerStatus("success", "Thread details updated.");
        setIsEditingThread(null);
        await loadThreads(true);
      } else {
        triggerStatus("error", res.error || "Thread edit failed.");
      }
    } catch (err) {
      triggerStatus("error", "Failed to save thread changes.");
    }
  };

  // 7. Handle Deleting Thread
  const handleDeleteConfirm = async () => {
    if (!isDeletingThread) return;
    const threadIdToDelete = isDeletingThread.id;

    try {
      const res = await deleteContactThread(threadIdToDelete);
      if (res.success) {
        triggerStatus("success", "Contact thread permanently purged.");
        setIsDeletingThread(null);
        if (selectedThread?.id === threadIdToDelete) {
          setSelectedThread(null);
        }
        await loadThreads(true);
      } else {
        triggerStatus("error", res.error || "Deletion failed.");
      }
    } catch (err) {
      triggerStatus("error", "Failed to purge contact thread.");
    }
  };

  // Filter & Sort Threads
  const filteredThreads = threads.filter(thread => {
    const query = searchQuery.toLowerCase().trim();
    const clientName = (thread.client?.displayName || "").toLowerCase();
    const clientEmail = (thread.client?.email || "").toLowerCase();
    const company = (thread.company_name || "").toLowerCase();
    const subject = (thread.subject || "").toLowerCase();
    const projectType = (thread.project_type || "").toLowerCase();

    const matchesSearch = !query || 
      clientName.includes(query) || 
      clientEmail.includes(query) || 
      company.includes(query) || 
      subject.includes(query) || 
      projectType.includes(query);

    const matchesType = filterProjectType === "All Types" || thread.project_type === filterProjectType;
    const matchesStatus = filterStatus === "all" || thread.status === filterStatus;

    return matchesSearch && matchesType && matchesStatus;
  }).sort((a, b) => {
    if (sortBy === "last_activity") {
      return new Date(b.last_message_at || b.created_at).getTime() - new Date(a.last_message_at || a.created_at).getTime();
    } else if (sortBy === "newest") {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    } else {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    }
  });

  const getStatusBadge = (status: ContactThreadStatus) => {
    switch (status) {
      case "open":
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">OPEN</span>;
      case "in_progress":
        return <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">IN PROGRESS</span>;
      case "resolved":
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">RESOLVED</span>;
      case "closed":
        return <span className="bg-white/10 text-text-muted border border-white/10 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">CLOSED</span>;
      default:
        return <span className="bg-white/10 text-text-muted border border-white/10 text-[9px] font-mono tracking-wider uppercase px-2 py-0.5 rounded">{status}</span>;
    }
  };

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return "N/A";
    const date = new Date(isoStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Local Status Alert */}
      {localStatus && (
        <div className={`p-4 rounded border text-xs font-sans flex items-center gap-2 ${
          localStatus.type === "success" 
            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
            : "bg-red-500/10 border-red-500/20 text-red-400"
        }`}>
          {localStatus.type === "success" ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{localStatus.text}</span>
        </div>
      )}

      {/* Main Grid: Left = Inbox List / Search / Filters, Right = Active Conversation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* ============================================================ */}
        {/* INBOX COLUMN (4 cols on lg screens, hide on mobile if viewing thread) */}
        {/* ============================================================ */}
        <div className={`lg:col-span-5 flex flex-col gap-4 ${selectedThread ? "hidden lg:flex" : "flex"}`}>
          
          {/* Header & Controls */}
          <div className="bg-[#111115] border border-white/10 p-5 rounded-lg flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-accent" />
                <h3 className="font-display text-base font-bold text-white">Contact Inquiries</h3>
              </div>
              <button
                onClick={() => loadThreads()}
                className="p-1.5 text-text-muted hover:text-white hover:bg-white/5 rounded transition-colors"
                title="Refresh thread registry"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingThreads ? "animate-spin text-accent" : ""}`} />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by client, email, company or subject..."
                className="w-full bg-white/5 border border-white/10 rounded pl-9 pr-3 py-2 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-accent font-sans"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Filter Dropdowns */}
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-text-muted uppercase">Project Type</label>
                <select
                  value={filterProjectType}
                  onChange={(e) => setFilterProjectType(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-accent font-sans"
                >
                  {PROJECT_TYPES.map(type => (
                    <option key={type} value={type} className="bg-[#121216] text-white">{type}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-text-muted uppercase">Status Filter</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-accent font-sans"
                >
                  {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value} className="bg-[#121216] text-white">{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sorting */}
            <div className="flex items-center justify-between pt-2 border-t border-white/5 font-mono text-[10px] text-text-muted">
              <span>Showing {filteredThreads.length} of {threads.length} threads</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent border-none text-accent focus:outline-none font-mono text-[10px] cursor-pointer"
              >
                <option value="last_activity" className="bg-[#121216] text-white">Sort: Last Activity</option>
                <option value="newest" className="bg-[#121216] text-white">Sort: Newest First</option>
                <option value="oldest" className="bg-[#121216] text-white">Sort: Oldest First</option>
              </select>
            </div>
          </div>

          {/* Threads List */}
          <div className="flex flex-col gap-2 max-h-[600px] overflow-y-auto pr-1">
            {loadingThreads ? (
              <div className="border border-white/5 bg-[#111115]/40 rounded-lg p-8 text-center flex flex-col items-center gap-2">
                <Loader2 className="w-5 h-5 text-accent animate-spin" />
                <span className="font-mono text-[10px] text-text-muted uppercase">Loading inquiry threads...</span>
              </div>
            ) : filteredThreads.length === 0 ? (
              <div className="border border-dashed border-white/10 bg-[#111115]/40 rounded-lg p-8 text-center flex flex-col items-center gap-2">
                <Mail className="w-6 h-6 text-text-muted/40" />
                <p className="font-sans text-xs text-text-muted">No contact inquiries matched your current filter.</p>
              </div>
            ) : (
              filteredThreads.map(thread => {
                const isSelected = selectedThread?.id === thread.id;
                const clientName = thread.client?.displayName || "Client";
                const clientEmail = thread.client?.email || "";

                return (
                  <button
                    key={thread.id}
                    onClick={() => setSelectedThread(thread)}
                    className={`text-left p-4 rounded-lg border transition-all duration-200 cursor-pointer flex flex-col gap-2 relative ${
                      isSelected 
                        ? "bg-accent/10 border-accent text-white shadow-lg" 
                        : "bg-[#111115]/60 border-white/5 hover:border-white/15 hover:bg-[#111115]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-bold text-white truncate max-w-[180px]">
                        {clientName}
                      </span>
                      {getStatusBadge(thread.status)}
                    </div>

                    <div className="font-sans text-xs text-text-primary font-medium truncate">
                      {thread.subject}
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono text-text-muted mt-1 pt-2 border-t border-white/5">
                      <span className="truncate max-w-[150px]">{thread.project_type}</span>
                      <span>{formatDate(thread.last_message_at || thread.created_at)}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* CONVERSATION VIEW COLUMN (7 cols on lg screens) */}
        {/* ============================================================ */}
        <div className={`lg:col-span-7 flex flex-col gap-4 ${!selectedThread ? "hidden lg:flex" : "flex"}`}>
          {selectedThread ? (
            <div className="bg-[#111115] border border-white/10 rounded-lg flex flex-col h-[700px] overflow-hidden">
              
              {/* Conversation Header */}
              <div className="p-5 border-b border-white/10 bg-white/[0.02] flex flex-col gap-3">
                
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setSelectedThread(null)}
                    className="lg:hidden flex items-center gap-1 font-mono text-[10px] text-accent uppercase hover:underline mb-1"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Back to Inbox
                  </button>

                  <div className="flex items-center gap-2">
                    {getStatusBadge(selectedThread.status)}
                    <span className="font-mono text-[10px] text-text-muted uppercase">
                      ID: {selectedThread.id.substring(0, 8)}
                    </span>
                  </div>

                  {/* Actions Dropdown / Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setIsEditingThread(selectedThread);
                        setEditSubject(selectedThread.subject);
                        setEditProjectType(selectedThread.project_type);
                        setEditCompanyName(selectedThread.company_name || "");
                      }}
                      className="p-1.5 text-text-muted hover:text-white hover:bg-white/5 rounded transition-colors"
                      title="Edit thread details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setIsDeletingThread(selectedThread)}
                      className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                      title="Purge thread"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    {selectedThread.subject}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-text-muted mt-1">
                    <span className="flex items-center gap-1 text-white">
                      <User className="w-3 h-3 text-accent" />
                      {selectedThread.client?.displayName || "Client"} ({selectedThread.client?.email || "No Email"})
                    </span>

                    {selectedThread.company_name && (
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-text-muted" />
                        {selectedThread.company_name}
                      </span>
                    )}

                    <span className="flex items-center gap-1 font-mono text-[10px]">
                      <Tag className="w-3 h-3 text-text-muted" />
                      {selectedThread.project_type}
                    </span>
                  </div>
                </div>

                {/* Status Selector Bar */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                  <span className="font-mono text-[10px] text-text-muted uppercase">Update Status:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(["open", "in_progress", "resolved", "closed"] as ContactThreadStatus[]).map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(st)}
                        className={`font-mono text-[9px] uppercase tracking-wider px-2.5 py-1 rounded transition-all cursor-pointer ${
                          selectedThread.status === st
                            ? "bg-accent text-white font-bold"
                            : "bg-white/5 text-text-muted hover:text-white hover:bg-white/10"
                        }`}
                      >
                        {st.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Message History Feed */}
              <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">
                {loadingMessages ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2">
                    <Loader2 className="w-5 h-5 text-accent animate-spin" />
                    <span className="font-mono text-[10px] text-text-muted uppercase">Decrypting conversation stream...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-text-muted">
                    <MessageSquare className="w-6 h-6 opacity-30" />
                    <span className="font-sans text-xs">No recorded messages in this thread yet.</span>
                  </div>
                ) : (
                  messages.map(msg => {
                    const isAdmin = msg.sender_role === "admin";
                    const senderName = isAdmin 
                      ? "Muhammad Saim & Faiz Rasool (Studio Admin)" 
                      : (msg.sender?.displayName || selectedThread.client?.displayName || "Client");

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] ${isAdmin ? "ml-auto items-end" : "mr-auto items-start"}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`font-mono text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                            isAdmin 
                              ? "bg-accent/20 text-accent border border-accent/30" 
                              : "bg-white/10 text-text-muted border border-white/10"
                          }`}>
                            {isAdmin ? "Studio Admin" : "Client"}
                          </span>
                          <span className="font-sans text-xs text-text-muted font-medium">
                            {senderName}
                          </span>
                          <span className="font-mono text-[9px] text-text-muted">
                            {formatDate(msg.created_at)}
                          </span>
                        </div>

                        <div className={`p-4 rounded-lg text-xs leading-relaxed font-sans whitespace-pre-wrap border ${
                          isAdmin 
                            ? "bg-accent/15 border-accent/30 text-white rounded-tr-none" 
                            : "bg-surface-elevated border-white/10 text-white rounded-tl-none"
                        }`}>
                          {msg.message}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input Dock */}
              <form onSubmit={handleSendReply} className="p-4 border-t border-white/10 bg-white/[0.02] flex flex-col gap-3">
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type official studio reply to client..."
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-xs text-white placeholder:text-text-muted focus:outline-none focus:border-accent font-sans resize-none"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                      handleSendReply(e);
                    }
                  }}
                />

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] text-text-muted hidden sm:inline">
                    Press Ctrl+Enter to dispatch reply immediately
                  </span>

                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="font-mono text-[10px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white disabled:bg-white/30 disabled:cursor-not-allowed px-6 py-2.5 rounded-full flex items-center gap-2 transition-all cursor-pointer ml-auto active:scale-95 font-medium"
                  >
                    {sendingReply ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Transmitting...
                      </>
                    ) : (
                      <>
                        Transmit Studio Reply
                        <Send className="w-3 h-3" />
                      </>
                    )}
                  </button>
                </div>
              </form>

            </div>
          ) : (
            <div className="border border-dashed border-white/10 bg-[#111115]/30 rounded-lg p-16 text-center flex flex-col items-center justify-center gap-3 h-[700px]">
              <MessageSquare className="w-10 h-10 text-white/20" />
              <h4 className="font-display text-sm font-bold text-white">No Inquiry Thread Selected</h4>
              <p className="font-sans text-xs text-text-muted max-w-xs">
                Select a client contact request from the inbox column to view details, inspect original project specifications, and reply in real time.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Edit Thread Modal */}
      {isEditingThread && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#121216] border border-white/10 rounded-lg p-6 flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h4 className="font-display text-sm font-bold text-white">Edit Thread Metadata</h4>
              <button onClick={() => setIsEditingThread(null)} className="text-text-muted hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveThreadEdit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-text-muted uppercase">Subject</label>
                <input
                  type="text"
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-text-muted uppercase">Project Type</label>
                <select
                  value={editProjectType}
                  onChange={(e) => setEditProjectType(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                >
                  {PROJECT_TYPES.filter(t => t !== "All Types").map(t => (
                    <option key={t} value={t} className="bg-[#121216] text-white">{t}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-text-muted uppercase">Company Name</label>
                <input
                  type="text"
                  value={editCompanyName}
                  onChange={(e) => setEditCompanyName(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditingThread(null)}
                  className="px-4 py-2 font-mono text-[10px] text-text-muted hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-accent text-white font-mono text-[10px] uppercase rounded hover:bg-accent/80"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Thread Confirmation Modal */}
      {isDeletingThread && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#121216] border border-red-500/20 rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-red-400">
              <ShieldAlert className="w-5 h-5" />
              <h4 className="font-display text-sm font-bold">Purge Contact Thread</h4>
            </div>

            <p className="font-sans text-xs text-text-muted leading-relaxed">
              Are you sure you want to permanently delete the inquiry thread <strong className="text-white">"{isDeletingThread.subject}"</strong>? All message logs will be purged from Supabase.
            </p>

            <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsDeletingThread(null)}
                className="px-4 py-2 font-mono text-[10px] text-text-muted hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-500 text-white font-mono text-[10px] uppercase rounded hover:bg-red-600"
              >
                Purge Thread
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
