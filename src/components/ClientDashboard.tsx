import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import ClientContactInbox from "./ClientContactInbox";
import { motion, AnimatePresence } from "motion/react";
import { 
  Briefcase, 
  Clock, 
  MessageSquare, 
  Calendar, 
  Plus, 
  Send, 
  ExternalLink, 
  CheckCircle, 
  Sparkles, 
  AlertCircle,
  FileText,
  UserCheck,
  ChevronRight,
  LogOut,
  Video,
  Trash2,
  Edit3,
  PlusCircle,
  RefreshCw,
  Database,
  List,
  Sliders,
  Layers,
  CheckSquare,
  Square
} from "lucide-react";
import { ServiceDetail, fetchServices, addService, updateService, deleteService, resetServicesToDefault, fetchDeliverableStreams, fetchDeliverables } from "../lib/db";
import { DeliverableStream, Deliverable, ProjectPhase } from "../types";

interface ClientDashboardProps {
  user: any;
  onLogout: () => void;
  onSwitchToAdmin?: () => void;
}

interface Project {
  id: string;
  name: string;
  status: "Briefing" | "Development" | "QA" | "Launch";
  progress: number;
  brief: string;
  prototypeLink: string;
  deadline: string;
}

interface Message {
  id: string;
  senderName: string;
  senderRole: string;
  message: string;
  timestamp: any;
}

interface Consultation {
  id: string;
  title: string;
  date: string;
  time: string;
  status: "Pending" | "Approved" | "Declined" | "Rescheduled" | "Scheduled" | "Completed";
  meetLink?: string;
}

export default function ClientDashboard({ user, onLogout, onSwitchToAdmin }: ClientDashboardProps) {
  const [profile, setProfile] = useState<{ displayName?: string; companyName?: string; role?: string }>({});
  const [projects, setProjects] = useState<Project[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  
  // Deliverables system client state
  const [deliverableStreams, setDeliverableStreams] = useState<DeliverableStream[]>([]);
  const [selectedStreamForMilestones, setSelectedStreamForMilestones] = useState<DeliverableStream | null>(null);
  const [deliverablesForSelectedStream, setDeliverablesForSelectedStream] = useState<Deliverable[]>([]);
  const [isLoadingStreams, setIsLoadingStreams] = useState(true);
  const [streamsError, setStreamsError] = useState<string | null>(null);
  const [isLoadingDeliverables, setIsLoadingDeliverables] = useState(false);
  
  // Tab Navigation for Client Portal
  const [activeTab, setActiveTab] = useState<"projects" | "inquiries" | "messages" | "consultations" | "services">("projects");

  // Input states
  const [newMessage, setNewMessage] = useState("");
  const [isSubmittingMsg, setIsSubmittingMsg] = useState(false);

  const [newProjName, setNewProjName] = useState("");
  const [newProjBrief, setNewProjBrief] = useState("");
  const [isRequestingProj, setIsRequestingProj] = useState(false);
  const [projSuccess, setProjSuccess] = useState(false);

  const [bookingTitle, setBookingTitle] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Services DB States
  const [services, setServices] = useState<ServiceDetail[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [isEditingService, setIsEditingService] = useState<ServiceDetail | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);
  const [srvId, setSrvId] = useState("");
  const [srvTitle, setSrvTitle] = useState("");
  const [srvDescription, setSrvDescription] = useState("");
  const [srvDetails, setSrvDetails] = useState("");
  const [srvCapabilities, setSrvCapabilities] = useState("");
  const [srvTechStack, setSrvTechStack] = useState("");
  const [srvStatusMsg, setSrvStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Custom non-blocking confirm modal state
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void | Promise<void>;
  } | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  const loadServices = async () => {
    setIsLoadingServices(true);
    try {
      const data = await fetchServices();
      setServices(data);
    } catch (err) {
      console.error("Error loading services in dashboard:", err);
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSrvStatusMsg(null);
    if (!srvId.trim() || !srvTitle.trim()) {
      setSrvStatusMsg({ type: "error", text: "ID and Title are required coordinates." });
      return;
    }
    
    // Check if ID is clean
    const cleanId = srvId.trim().toLowerCase().replace(/\s+/g, "-");
    
    const newService: ServiceDetail = {
      id: cleanId,
      title: srvTitle.trim(),
      description: srvDescription.trim(),
      details: srvDetails.split("\n").map(l => l.trim()).filter(Boolean),
      capabilities: srvCapabilities.split("\n").map(l => l.trim()).filter(Boolean),
      techStack: srvTechStack.split(",").map(t => t.trim()).filter(Boolean),
    };

    try {
      await addService(newService);
      setSrvStatusMsg({ type: "success", text: "Service registered inside cloud coordinates." });
      // Reset inputs
      setSrvId("");
      setSrvTitle("");
      setSrvDescription("");
      setSrvDetails("");
      setSrvCapabilities("");
      setSrvTechStack("");
      setIsAddingService(false);
      loadServices();
    } catch (err) {
      setSrvStatusMsg({ type: "error", text: "Transaction failed. Check rules compliance." });
    }
  };

  const handleUpdateService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSrvStatusMsg(null);
    if (!isEditingService) return;

    const updatedService: ServiceDetail = {
      id: isEditingService.id,
      title: srvTitle.trim(),
      description: srvDescription.trim(),
      details: srvDetails.split("\n").map(l => l.trim()).filter(Boolean),
      capabilities: srvCapabilities.split("\n").map(l => l.trim()).filter(Boolean),
      techStack: srvTechStack.split(",").map(t => t.trim()).filter(Boolean),
    };

    try {
      await updateService(isEditingService.id, updatedService);
      setSrvStatusMsg({ type: "success", text: "Service coordinates updated successfully." });
      setIsEditingService(null);
      loadServices();
    } catch (err) {
      setSrvStatusMsg({ type: "error", text: "Failed to update service coordinates." });
    }
  };

  const handleDeleteService = (serviceId: string) => {
    setConfirmModal({
      title: "Delete Service",
      message: "Are you sure you want to delete this service from the global database? This action cannot be undone.",
      confirmText: "Delete Service",
      isDestructive: true,
      onConfirm: async () => {
        setSrvStatusMsg(null);
        try {
          await deleteService(serviceId);
          setSrvStatusMsg({ type: "success", text: "Service removed from database." });
          loadServices();
        } catch (err) {
          setSrvStatusMsg({ type: "error", text: "Failed to remove service." });
        }
      }
    });
  };

  const handleResetServices = () => {
    setConfirmModal({
      title: "Restore Agency Defaults",
      message: "This will erase all custom service changes and restore the original agency defaults. Proceed?",
      confirmText: "Restore Defaults",
      isDestructive: false,
      onConfirm: async () => {
        setSrvStatusMsg(null);
        setIsLoadingServices(true);
        try {
          await resetServicesToDefault();
          setSrvStatusMsg({ type: "success", text: "Original service coordinates restored." });
          loadServices();
        } catch (err) {
          setSrvStatusMsg({ type: "error", text: "Failed to restore defaults." });
        } finally {
          setIsLoadingServices(false);
        }
      }
    });
  };

  const startEditService = (srv: ServiceDetail) => {
    setIsEditingService(srv);
    setIsAddingService(false);
    setSrvId(srv.id);
    setSrvTitle(srv.title);
    setSrvDescription(srv.description);
    setSrvDetails(srv.details.join("\n"));
    setSrvCapabilities(srv.capabilities.join("\n"));
    setSrvTechStack(srv.techStack.join(", "));
  };

  const startAddService = () => {
    setIsAddingService(true);
    setIsEditingService(null);
    setSrvId("");
    setSrvTitle("");
    setSrvDescription("");
    setSrvDetails("");
    setSrvCapabilities("");
    setSrvTechStack("");
  };

  // Fetch client user profile (company name, etc)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: docSnap, error } = await supabase.from("users").select("*").eq("uid", user.uid).single();
        let profileData: any = {};
        
        if (!error && docSnap) {
          profileData = docSnap;
        } else {
          profileData = { 
            uid: user.uid,
            displayName: user.displayName || "Client Partner", 
            companyName: "Elite Corp",
            role: "client"
          };
        }

        // Force 'howsaim216@gmail.com' to be an admin in DB persistently!
        const userEmail = (user.email || profileData.email || "").toLowerCase();
        if (userEmail === "howsaim216@gmail.com") {
          if (profileData.role !== "admin") {
            profileData.role = "admin";
            // Persist to database
            await supabase.from("users").upsert({ ...profileData, role: "admin" });
          }
        } else {
          // If no doc existed, seed it
          if (error || !docSnap) {
            await supabase.from("users").insert({ ...profileData, createdAt: new Date().toISOString() });
          }
        }

        setProfile(profileData);
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };
    fetchProfile();
  }, [user]);

  // Real-time query for capabilities database
  useEffect(() => {
    loadServices();

    const channelServices = supabase.channel('public_services_client_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'public_services' }, () => {
        loadServices();
      })
      .subscribe();

    return () => {
      channelServices.unsubscribe();
    };
  }, []);

  // Real-time query for client projects
  useEffect(() => {
    const fetchProjs = async () => {
      const { data, error } = await supabase.from("projects").select("*").eq("clientUid", user.uid);
      if (!error && data) {
        setProjects((data as Project[]).sort((a, b) => b.progress - a.progress));
      }
    };

    fetchProjs();

    const channel = supabase.channel('projects_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `clientUid=eq.${user.uid}` }, () => {
        fetchProjs();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user]);

  // Real-time query for secure messages thread
  useEffect(() => {
    const fetchMsgs = async () => {
      const { data, error } = await supabase.from("messages").select("*").eq("userUid", user.uid).order("timestamp", { ascending: true });
      if (!error && data) {
        setMessages(data as Message[]);
      }
    };

    fetchMsgs();

    const channel = supabase.channel('messages_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages', filter: `userUid=eq.${user.uid}` }, () => {
        fetchMsgs();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user]);

  // Real-time query for consultations
  useEffect(() => {
    const fetchConsults = async () => {
      const { data, error } = await supabase.from("consultations").select("*").eq("userUid", user.uid);
      if (!error && data) {
        setConsultations((data as Consultation[]).sort((a, b) => a.date.localeCompare(b.date)));
      }
    };

    fetchConsults();

    const channel = supabase.channel('consultations_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'consultations', filter: `userUid=eq.${user.uid}` }, () => {
        fetchConsults();
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [user]);

  // Real-time query for client-specific deliverable streams
  useEffect(() => {
    let isMounted = true;
    const fetchClientStreams = async () => {
      try {
        setStreamsError(null);
        const allStreams = await fetchDeliverableStreams();
        if (!isMounted) return;
        
        const userEmailLower = user?.email ? String(user.email).toLowerCase() : "";
        const userUid = user?.uid || user?.id || "";

        const filtered = allStreams.filter(s => {
          if (!s.client_id) return true;
          const clientIdStr = String(s.client_id).toLowerCase();
          if (clientIdStr === 'all' || clientIdStr === 'public') return true;
          if (userEmailLower && clientIdStr === userEmailLower) return true;
          if (userUid && clientIdStr === String(userUid).toLowerCase()) return true;
          return false;
        });
        setDeliverableStreams(filtered as DeliverableStream[]);
      } catch (err: any) {
        console.error("Error fetching deliverable streams:", err);
        if (isMounted) {
          setStreamsError(err?.message || "Failed to load deliverable streams.");
        }
      } finally {
        if (isMounted) {
          setIsLoadingStreams(false);
        }
      }
    };

    fetchClientStreams();

    const channelStreams = supabase.channel('client_streams_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliverable_streams' }, () => {
        fetchClientStreams();
      })
      .subscribe();

    return () => {
      isMounted = false;
      channelStreams.unsubscribe();
    };
  }, [user]);

  // Keep selectedStreamForMilestones in sync with deliverableStreams updates in real time
  useEffect(() => {
    if (deliverableStreams.length > 0) {
      if (!selectedStreamForMilestones) {
        setSelectedStreamForMilestones(deliverableStreams[0]);
      } else {
        const fresh = deliverableStreams.find(s => s.id === selectedStreamForMilestones.id);
        if (fresh) {
          setSelectedStreamForMilestones(fresh);
        } else {
          setSelectedStreamForMilestones(deliverableStreams[0]);
        }
      }
    } else {
      setSelectedStreamForMilestones(null);
    }
  }, [deliverableStreams]);

  // Real-time query for milestones/deliverables inside selected stream
  useEffect(() => {
    if (!selectedStreamForMilestones) {
      setDeliverablesForSelectedStream([]);
      setIsLoadingDeliverables(false);
      return;
    }

    let isMounted = true;
    const fetchStreamDeliverables = async () => {
      setIsLoadingDeliverables(true);
      try {
        const data = await fetchDeliverables(selectedStreamForMilestones.id);
        if (isMounted) {
          setDeliverablesForSelectedStream(data as Deliverable[]);
        }
      } catch (err) {
        console.error("Error fetching deliverables:", err);
      } finally {
        if (isMounted) {
          setIsLoadingDeliverables(false);
        }
      }
    };

    fetchStreamDeliverables();

    const channelDeliverables = supabase.channel('client_deliverables_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliverables' }, () => {
        fetchStreamDeliverables();
      })
      .subscribe();

    return () => {
      isMounted = false;
      channelDeliverables.unsubscribe();
    };
  }, [selectedStreamForMilestones]);

  // Autoscroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeTab]);

  // Handle direct message submission & trigger automatic tailored studio response
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSubmittingMsg) return;

    const userMsg = newMessage;
    setNewMessage("");
    setIsSubmittingMsg(true);

    try {
      // 1. Add user message
      const { error } = await supabase.from("messages").insert({
        userUid: user.uid,
        senderName: profile.displayName || user.displayName || "Client Partner",
        senderRole: "Client",
        message: userMsg,
        timestamp: new Date().toISOString()
      });

      if (error) throw error;
      setIsSubmittingMsg(false);

      // 2. Trigger automatic smart response from Founders in 1.5s
      setTimeout(async () => {
        let reply = "";
        const lowerMsg = userMsg.toLowerCase();

        if (lowerMsg.includes("design") || lowerMsg.includes("figma") || lowerMsg.includes("wireframe")) {
          reply = `Greetings! Faiz Rasool here. We are putting final editorial touches on the interactive prototype in Figma. We're matching your brand's luxury identity with ultra-smooth transitions. I will send you the updated high-fidelity flow on Tuesday for our live review session!`;
        } else if (lowerMsg.includes("timeline") || lowerMsg.includes("deadline") || lowerMsg.includes("when") || lowerMsg.includes("schedule")) {
          reply = `Saim here. Regarding the project parameters: we are absolutely tracking to hit our target coordinates. QA reviews of the initial React architecture are running in parallel. I'll summarize our current milestone velocity in our next consultation sync.`;
        } else if (lowerMsg.includes("cost") || lowerMsg.includes("invoice") || lowerMsg.includes("payment") || lowerMsg.includes("budget")) {
          reply = `Hello! Regarding billing mechanics: all standard billing increments are posted under secure invoices. Let's touch base during our upcoming coordination call to lock down any custom scope additions you've requested.`;
        } else if (lowerMsg.includes("tech") || lowerMsg.includes("react") || lowerMsg.includes("next") || lowerMsg.includes("development") || lowerMsg.includes("code")) {
          reply = `Faiz Rasool here. We are fully committed to custom-engineered code. The core stack is Vite + React paired with highly-optimized WebGL shaders for the visual luxury. Zero templates, all hand-crafted modular components for maximum speed and longevity.`;
        } else {
          reply = `Saim & Faiz Rasool here! We appreciate you sending over these coordinates. We've logged your notes in our current sprint board. Let's make sure we unpack these details fully during our next scheduled consultation block. Talk soon!`;
        }

        await supabase.from("messages").insert({
          userUid: user.uid,
          senderName: "Saim & Faiz Rasool",
          senderRole: "Founders",
          message: reply,
          timestamp: new Date().toISOString()
        });
      }, 1500);

    } catch (err) {
      console.error("Error sending message:", err);
      setIsSubmittingMsg(false);
    }
  };

  // Handle requesting a new project
  const handleRequestProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim() || !newProjBrief.trim() || isRequestingProj) return;

    setIsRequestingProj(true);
    try {
      const { error } = await supabase.from("projects").insert({
        clientUid: user.uid,
        name: newProjName,
        brief: newProjBrief,
        status: "Briefing",
        progress: 5,
        prototypeLink: "#",
        deadline: "TBD",
        lastUpdated: new Date().toISOString()
      });

      if (error) throw error;

      // Send confirmation message to chat thread
      await supabase.from("messages").insert({
        userUid: user.uid,
        senderName: "Klyde System",
        senderRole: "Automated Desk",
        message: `System Alert: A new project parameter request for "${newProjName}" has been successfully logged into Supabase. Saim & Faiz Rasool have been flagged to review your briefing coordinates and generate a strategic estimate.`,
        timestamp: new Date().toISOString()
      });

      setNewProjName("");
      setNewProjBrief("");
      setProjSuccess(true);
      setTimeout(() => setProjSuccess(false), 4000);
    } catch (err) {
      console.error("Error creating project:", err);
    } finally {
      setIsRequestingProj(false);
    }
  };

  // Handle booking consultation
  const handleBookConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTitle.trim() || !bookingDate || !bookingTime || isBooking) return;

    setIsBooking(true);
    try {
      const { error } = await supabase.from("consultations").insert({
        userUid: user.uid,
        title: bookingTitle,
        date: bookingDate,
        time: bookingTime,
        status: "Pending",
        clientName: profile.displayName || user.displayName || user.email || "Client Partner",
        clientEmail: user.email || "",
        clientCompany: profile.companyName || "Elite Corp",
        createdAt: new Date().toISOString(),
        meetLink: "https://meet.google.com/abc-defg-hij"
      });

      if (error) throw error;

      // Send system message
      await supabase.from("messages").insert({
        userUid: user.uid,
        senderName: "Klyde Desk",
        senderRole: "Automated Scheduler",
        message: `Sync Request Logged: Saim & Faiz Rasool have been notified of your synchronization request for "${bookingTitle}" on ${bookingDate} at ${bookingTime} EST. You will see this block update to "Approved" on your panel once confirmed.`,
        timestamp: new Date().toISOString()
      });

      setBookingTitle("");
      setBookingDate("");
      setBookingTime("");
      setBookingSuccess(true);
      setTimeout(() => setBookingSuccess(false), 4000);
    } catch (err) {
      console.error("Error booking consultation:", err);
    } finally {
      setIsBooking(false);
    }
  };

  const STREAM_PHASES: ProjectPhase[] = ["Briefing", "Development", "QA", "Launch"];
  const LIFECYCLE_STEPS: { phase: ProjectPhase; code: string; label: string }[] = [
    { phase: "Briefing", code: "01", label: "01 Briefing" },
    { phase: "Development", code: "02", label: "02 Development" },
    { phase: "QA", code: "03", label: "03 QA" },
    { phase: "Launch", code: "04", label: "04 Launch" }
  ];

  const getStatusColor = (status: Project["status"]) => {
    switch (status) {
      case "Briefing": return "text-blue-400 bg-blue-500/10 border-blue-500/20";
      case "Development": return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "QA": return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20";
      case "Launch": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    }
  };

  const getPhaseBadgeColor = (phase: string) => {
    switch (phase) {
      case "Briefing": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "Development": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "QA": return "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
      case "Launch": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      default: return "bg-white/5 text-text-muted border-white/10";
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 min-h-[500px]">
      
      {/* Top Welcome Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#111111]/60 border border-white/5 p-6 rounded-md">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-accent" />
            <span className="font-mono text-[9px] tracking-[0.25em] text-accent uppercase">
              SECURE WORKSPACE SESSION
            </span>
          </div>
          <h3 className="font-display text-2xl font-black text-text-primary">
            {profile.displayName || user.displayName || "Client Partner"}
          </h3>
          <p className="font-sans text-xs text-text-muted">
            Managing coordinates for <span className="text-white font-medium">{profile.companyName || "Elite Organization"}</span>
          </p>
        </div>

        <div className="flex gap-2">
          {onSwitchToAdmin && profile.role === "admin" && (
            <button
              onClick={onSwitchToAdmin}
              className="font-mono text-[10px] tracking-widest uppercase text-accent hover:text-white px-4 py-2 border border-accent/20 hover:bg-accent/10 rounded flex items-center gap-2 transition-all cursor-pointer font-semibold"
            >
              <Sliders className="w-3.5 h-3.5" />
              Admin Panel
            </button>
          )}
          <button
            onClick={onLogout}
            className="font-mono text-[10px] tracking-widest uppercase text-text-muted hover:text-white px-4 py-2 border border-white/10 hover:border-white/20 rounded flex items-center gap-2 transition-all cursor-pointer bg-white/5 hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            Disconnect
          </button>
        </div>
      </div>

      {/* Tabs Selector Navigation */}
      <div className="flex border-b border-white/5 gap-1 pb-px overflow-x-auto no-scrollbar">
        {(["projects", "inquiries", "messages", "consultations", "services"] as const)
          .filter((tab) => tab !== "services" || profile.role === "admin")
          .map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-3.5 font-mono text-xs tracking-widest uppercase transition-all relative border-b-2 cursor-pointer focus:outline-none whitespace-nowrap ${
                  isActive 
                    ? "text-accent border-accent font-semibold" 
                    : "text-text-muted border-transparent hover:text-text-primary hover:border-white/10"
                }`}
              >
                {tab === "projects" && "Deliverable Streams"}
                {tab === "inquiries" && "Contact Inquiries"}
                {tab === "messages" && "Founder Message Board"}
                {tab === "consultations" && "Consultation Syncs"}
                {tab === "services" && "Services Database"}
                {tab === "messages" && messages.length > 0 && (
                  <span className="ml-1.5 px-1.5 py-0.5 text-[8px] font-sans font-bold bg-accent text-white rounded-full">
                    {messages.length}
                  </span>
                )}
              </button>
            );
          })}
      </div>

      {/* Primary Workspace Window */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          
          {/* TAB 0: Contact Inquiries Threaded Inbox */}
          {activeTab === "inquiries" && (
            <motion.div
              key="inquiries-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <ClientContactInbox clientUser={user} />
            </motion.div>
          )}

          {/* TAB 1: Projects Deliverables Stream */}
          {activeTab === "projects" && (
            <motion.div
              key="projects-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Project Stream Timeline */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-accent" />
                    <h4 className="font-display text-base font-bold text-text-primary">
                      Active Deliverable Streams
                    </h4>
                  </div>
                  <span className="font-mono text-[9px] text-text-muted uppercase tracking-wider">
                    {deliverableStreams.length} pipelines registered
                  </span>
                </div>

                {isLoadingStreams ? (
                  <div className="border border-white/5 p-12 rounded bg-[#111111]/40 flex flex-col items-center justify-center gap-3">
                    <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <span className="font-mono text-xs text-text-muted uppercase tracking-widest">
                      Synchronizing deliverable streams...
                    </span>
                  </div>
                ) : streamsError ? (
                  <div className="border border-red-500/20 p-6 rounded bg-red-500/5 text-left">
                    <div className="flex items-center gap-2 text-red-400 font-mono text-xs mb-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>STREAM SYNCHRONIZATION ERROR</span>
                    </div>
                    <p className="font-sans text-xs text-text-muted mb-4">{streamsError}</p>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-mono text-[10px] tracking-wider uppercase rounded border border-white/10 transition-all cursor-pointer font-semibold"
                    >
                      Retry Connection
                    </button>
                  </div>
                ) : deliverableStreams.length === 0 ? (
                  <div className="border border-dashed border-white/10 p-12 text-center rounded bg-black/10">
                    <Briefcase className="w-8 h-8 mx-auto mb-3 text-white/20 animate-pulse" />
                    <p className="font-sans text-xs text-text-muted leading-relaxed">
                      Your high-fidelity deliverable streams are currently being calibrated by Saim &amp; Faiz Rasool. Once initialized, your live roadmap updates will automatically materialize here.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {deliverableStreams.map((stream) => {
                      const isSelected = selectedStreamForMilestones?.id === stream.id;
                      return (
                        <div 
                          key={stream.id} 
                          onClick={() => setSelectedStreamForMilestones(stream)}
                          className={`bg-[#111111]/80 border p-5 rounded transition-all duration-300 cursor-pointer text-left ${
                            isSelected 
                              ? "border-accent ring-1 ring-accent/30 bg-[#161616]/90 shadow-lg shadow-accent/5" 
                              : "border-white/5 hover:border-white/20"
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
                            <div>
                              <h5 className="font-display text-sm font-bold text-white leading-tight">
                                {stream.title}
                              </h5>
                              <p className="font-sans text-[11px] text-text-muted mt-0.5 line-clamp-1">
                                {stream.description || "No description provided."}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className={`text-[8px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border ${getPhaseBadgeColor(stream.current_phase)} font-semibold`}>
                                {stream.current_phase}
                              </span>
                              <span className={`text-[8px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border ${
                                stream.status === "Active" ? "bg-accent/10 text-accent border-accent/20 font-semibold" :
                                stream.status === "Completed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                                "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                              }`}>
                                {stream.status}
                              </span>
                            </div>
                          </div>

                          {/* 4-Step Database-Driven Phase Lifecycle Stepper */}
                          <div className="grid grid-cols-4 gap-1.5 mb-3 bg-white/[0.02] p-2.5 rounded border border-white/5">
                            {LIFECYCLE_STEPS.map((step, idx) => {
                              const currIdx = LIFECYCLE_STEPS.findIndex(s => s.phase === stream.current_phase);
                              const isPast = idx < currIdx;
                              const isCurrent = idx === currIdx;
                              return (
                                <div key={step.phase} className="flex flex-col gap-1.5">
                                  <div className="h-1.5 rounded-full w-full overflow-hidden bg-white/10">
                                    <div 
                                      className={`h-full transition-all duration-300 ${
                                        isPast 
                                          ? "bg-emerald-400" 
                                          : isCurrent 
                                          ? "bg-accent" 
                                          : "bg-transparent"
                                      }`}
                                      style={{ width: isPast ? "100%" : isCurrent ? `${Math.max(stream.progress_percentage, 10)}%` : "0%" }}
                                    />
                                  </div>
                                  <span className={`font-mono text-[8px] tracking-wider uppercase text-center truncate ${
                                    isCurrent ? "text-accent font-bold" : isPast ? "text-emerald-400/80" : "text-white/25"
                                  }`}>
                                    {step.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Progress bar */}
                          <div className="mb-4">
                            <div className="flex justify-between items-center mb-1 text-[10px] font-mono">
                              <span className="text-text-muted uppercase">PIPELINE MILESTONE VELOCITY</span>
                              <span className="text-accent font-bold">{stream.progress_percentage}%</span>
                            </div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-accent h-full rounded-full transition-all duration-500" 
                                style={{ width: `${stream.progress_percentage}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-[10px] font-mono text-text-muted pt-3 border-t border-white/5">
                            <span>Target Date: <strong className="text-white font-medium">{stream.target_date || "Continuous"}</strong></span>
                            <span className="text-accent group hover:text-white transition-colors flex items-center gap-1 font-semibold">
                              View Roadmap <ChevronRight className="w-3 h-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Milestones Road Map sidebar */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="bg-[#111111]/80 border border-white/10 p-5 rounded">
                  {selectedStreamForMilestones ? (
                    <div>
                      <div className="border-b border-white/5 pb-4 mb-4 text-left">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <span className="font-mono text-[8px] text-accent uppercase tracking-widest block font-semibold">
                            ACTIVE STREAM ROADMAP SYNC
                          </span>
                          <span className={`text-[8px] font-mono tracking-widest uppercase px-2 py-0.5 rounded border ${getPhaseBadgeColor(selectedStreamForMilestones.current_phase)} font-bold`}>
                            {selectedStreamForMilestones.current_phase}
                          </span>
                        </div>
                        <h5 className="font-display text-base font-bold text-white max-w-full truncate">
                          {selectedStreamForMilestones.title}
                        </h5>
                        <p className="font-sans text-[11px] text-text-muted mt-1 leading-normal">
                          {selectedStreamForMilestones.description || "Milestones tracker for this deliverable stream."}
                        </p>

                        {/* Phase Lifecycle Banner */}
                        <div className="mt-4 p-3 bg-white/[0.02] rounded border border-white/5">
                          <div className="flex justify-between items-center text-[10px] font-mono mb-2">
                            <span className="text-text-muted uppercase">CURRENT PHASE</span>
                            <span className="text-accent font-bold uppercase">
                              {selectedStreamForMilestones.current_phase} ({selectedStreamForMilestones.progress_percentage}%)
                            </span>
                          </div>
                          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden mb-3">
                            <div 
                              className="bg-accent h-full rounded-full transition-all duration-500" 
                              style={{ width: `${selectedStreamForMilestones.progress_percentage}%` }}
                            />
                          </div>
                          <div className="grid grid-cols-4 gap-1 text-[7px] font-mono text-center uppercase tracking-wider">
                            {LIFECYCLE_STEPS.map((s, idx) => {
                              const currIdx = LIFECYCLE_STEPS.findIndex(st => st.phase === selectedStreamForMilestones.current_phase);
                              const isPast = idx < currIdx;
                              const isCurrent = idx === currIdx;
                              return (
                                <span key={s.phase} className={isCurrent ? "text-accent font-bold" : isPast ? "text-emerald-400 font-semibold" : "text-white/20"}>
                                  {s.code}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-3 text-left">
                        <span className="font-mono text-[9px] text-white/80 uppercase tracking-wider font-bold">
                          DELIVERABLE MILESTONES
                        </span>
                        <span className="font-mono text-[9px] text-text-muted">
                          Target: {selectedStreamForMilestones.target_date || "Continuous"}
                        </span>
                      </div>

                      <div className="relative pl-4 border-l border-white/10 flex flex-col gap-5 max-h-[320px] overflow-y-auto pr-1 no-scrollbar text-left">
                        {isLoadingDeliverables ? (
                          <div className="py-8 text-center text-text-muted font-mono text-xs flex flex-col items-center gap-2">
                            <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                            <span>Syncing milestones...</span>
                          </div>
                        ) : deliverablesForSelectedStream.length === 0 ? (
                          <p className="font-sans text-xs text-text-muted py-3">No milestones posted for this pipeline stream yet.</p>
                        ) : (
                          deliverablesForSelectedStream.map((milestone) => {
                            const isCompleted = milestone.status === "Completed";
                            const isActive = milestone.status === "Active";
                            return (
                              <div key={milestone.id} className="relative">
                                {/* Connector Dot */}
                                <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border ${
                                  isCompleted 
                                    ? "bg-accent border-accent" 
                                    : isActive 
                                      ? "bg-[#111] border-accent animate-pulse" 
                                      : "bg-[#111] border-white/20"
                                }`} />

                                <div>
                                  <div className="flex justify-between items-start gap-2">
                                    <h6 className={`font-display text-xs font-bold leading-tight ${
                                      isCompleted ? "text-accent line-through opacity-85" : "text-white"
                                    }`}>
                                      {milestone.title}
                                    </h6>
                                    <span className={`font-mono text-[7px] tracking-wider px-1 py-0.5 rounded border shrink-0 uppercase ${
                                      isCompleted ? "bg-green-500/10 text-green-400 border-green-500/20 font-semibold" :
                                      isActive ? "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse font-semibold" :
                                      "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                                    }`}>
                                      {milestone.status}
                                    </span>
                                  </div>
                                  {milestone.description && (
                                    <p className="font-sans text-[11px] text-text-muted mt-0.5 leading-normal">
                                      {milestone.description}
                                    </p>
                                  )}
                                  <span className="font-mono text-[9px] text-text-muted/60 block mt-1.5">
                                    Target Date: {milestone.due_date || "Continuous"}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-left">
                      <Sliders className="w-6 h-6 text-accent/40 mx-auto mb-2" />
                      <p className="font-sans text-xs text-text-muted leading-normal text-center">
                        Select a deliverable pipeline on the left to see its active milestones timeline.
                      </p>
                    </div>
                  )}
                </div>

                {/* Request New Project Brief Box */}
                <div className="bg-[#111111]/80 border border-white/10 p-5 rounded text-left">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    <h5 className="font-display text-xs font-bold text-white uppercase tracking-wider">
                      Request Scope Coordinates
                    </h5>
                  </div>
                  <p className="font-sans text-[11px] text-text-muted leading-relaxed mb-3">
                    Submit parameters for custom features, brand upgrades, or performance iterations. Saim &amp; Faiz Rasool will evaluate coordinates within 24 hours.
                  </p>

                  <form onSubmit={handleRequestProject} className="flex flex-col gap-2.5">
                    {projSuccess && (
                      <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] text-emerald-400 font-sans flex items-center gap-1.5">
                        <CheckCircle className="w-3 h-3 flex-shrink-0" />
                        Coordinates registered inside core sprint board.
                      </div>
                    )}

                    <div className="flex flex-col gap-0.5">
                      <label className="font-mono text-[8px] text-text-muted uppercase">Stream/Feature Title</label>
                      <input
                        type="text"
                        required
                        value={newProjName}
                        onChange={(e) => setNewProjName(e.target.value)}
                        placeholder="e.g. Stripe checkout system"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans"
                      />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <label className="font-mono text-[8px] text-text-muted uppercase">Parameters Details</label>
                      <textarea
                        required
                        rows={3}
                        value={newProjBrief}
                        onChange={(e) => setNewProjBrief(e.target.value)}
                        placeholder="Define objectives and functional details..."
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isRequestingProj}
                      className="w-full bg-white hover:bg-accent text-black hover:text-white text-[9px] font-mono tracking-widest uppercase py-2.5 rounded flex items-center justify-center gap-2 transition-all font-bold cursor-pointer active:scale-95"
                    >
                      {isRequestingProj ? "SUBMITTING PARAMETERS..." : "TRANSMIT SPRINT COORDINATES"}
                    </button>
                  </form>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: Direct Founder Message Board */}
          {activeTab === "messages" && (
            <motion.div
              key="messages-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Main Secure Messenger */}
              <div className="lg:col-span-8 flex flex-col h-[500px] bg-[#111111]/40 border border-white/5 rounded-md relative overflow-hidden">
                <div className="px-5 py-4 border-b border-white/5 flex justify-between items-center bg-[#111111]/80">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                    <div>
                      <h4 className="font-display text-sm font-bold text-white">Direct Line: Saim &amp; Faiz Rasool</h4>
                      <p className="text-[10px] font-mono text-text-muted uppercase">FOUNDER SECURE ACCESS CHANNEL</p>
                    </div>
                  </div>
                  <span className="font-mono text-[9px] tracking-wider text-text-muted px-2 py-1 bg-white/5 border border-white/10 rounded">
                    ENCRYPTED
                  </span>
                </div>

                {/* Messages Streams */}
                <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4 no-scrollbar">
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-30 my-auto">
                      <MessageSquare className="w-8 h-8 mb-2" />
                      <p className="font-mono text-xs">NO SECURE LOGS YET</p>
                    </div>
                  ) : (
                    messages.map((msg, index) => {
                      const isFounders = msg.senderName === "Saim & Faiz Rasool" || msg.senderName === "Klyde System" || msg.senderName === "Klyde Desk";
                      return (
                        <div 
                          key={msg.id || index}
                          className={`flex flex-col max-w-[85%] ${isFounders ? "self-start" : "self-end items-end"}`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[9px] text-text-muted">
                              {msg.senderName}
                            </span>
                            <span className="font-mono text-[8px] px-1.5 py-0.5 bg-white/5 rounded text-text-muted uppercase tracking-wider">
                              {msg.senderRole}
                            </span>
                          </div>
                          
                          <div className={`p-4 rounded text-xs leading-relaxed font-sans ${
                            isFounders 
                              ? "bg-surface-elevated/80 text-text-primary rounded-tl-none border border-white/5" 
                              : "bg-accent text-white rounded-tr-none"
                          }`}>
                            {msg.message}
                          </div>
                        </div>
                      );
                    })
                  )}
                  {isSubmittingMsg && (
                    <div className="self-end flex flex-col items-end max-w-[85%]">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-[9px] text-text-muted">Posting...</span>
                      </div>
                      <div className="p-4 rounded-md text-xs bg-accent/40 text-white/50 rounded-tr-none animate-pulse">
                        Synchronizing coordinates...
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Secure Input Area */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-[#111111]/80 flex gap-3">
                  <input
                    type="text"
                    required
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Provide your briefing updates or ask about milestones..."
                    className="flex-1 bg-[#161616] border border-white/5 focus:border-accent text-xs text-white px-4 py-3 rounded-sm focus:outline-none placeholder:text-white/10 font-sans"
                  />
                  <button
                    type="submit"
                    className="p-3 bg-white hover:bg-accent text-black hover:text-white rounded-sm transition-all cursor-pointer flex items-center justify-center active:scale-95 focus:outline-none"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Direct Messenger Instructions Sidebar */}
              <div className="lg:col-span-4">
                <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md flex flex-col gap-4">
                  <h5 className="font-display text-md font-bold text-white">
                    Studio Communications
                  </h5>
                  <p className="font-sans text-xs text-text-muted leading-relaxed">
                    Welcome to your private direct line. You are connected with Saim (Product Lead) and Faiz Rasool (Systems Lead). 
                  </p>
                  
                  <div className="flex flex-col gap-3.5 border-t border-white/5 pt-4">
                    <span className="font-mono text-[9px] text-text-muted uppercase tracking-wider block">KEYWORD COORDINATES</span>
                    
                    <div className="flex flex-col gap-2.5 text-[11px] font-sans text-text-muted">
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-accent font-semibold flex-shrink-0 bg-accent/10 px-1 rounded">"design"</span>
                        <span>Triggers active Figma updates &amp; interface status reports.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-accent font-semibold flex-shrink-0 bg-accent/10 px-1 rounded">"timeline"</span>
                        <span>Asks for current sprint speeds &amp; release tracking.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-mono text-accent font-semibold flex-shrink-0 bg-accent/10 px-1 rounded">"tech"</span>
                        <span>Inquires about frontend/backend tech specs and React quality.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 3: Strategy Consultation Scheduler */}
          {activeTab === "consultations" && (
            <motion.div
              key="consultations-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Consultation Sync Schedule */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-lg font-bold text-text-primary">
                    Scheduled Strategy Synchronization Blocks
                  </h4>
                  <span className="font-mono text-[10px] text-text-muted uppercase">
                    {consultations.length} CONFERENCES
                  </span>
                </div>

                {consultations.length === 0 ? (
                  <div className="border border-dashed border-white/10 p-12 text-center rounded">
                    <Calendar className="w-8 h-8 mx-auto mb-3 text-white/20" />
                    <p className="font-sans text-sm text-text-muted">
                      No live coordination blocks scheduled. Complete a booking request.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {consultations.map((consult) => (
                      <div 
                        key={consult.id}
                        className="bg-surface-elevated/40 border border-white/5 p-5 rounded-md hover:border-accent/30 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="p-2.5 bg-accent/10 text-accent rounded border border-accent/20">
                            <Video className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="font-display text-sm font-bold text-white">
                              {consult.title}
                            </h5>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 font-mono text-[10px] text-text-muted">
                              <span>Date: {consult.date}</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
                              <span>Time: {consult.time} EST</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                          <span className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded border ${
                            consult.status === "Pending"
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              : consult.status === "Approved" || consult.status === "Scheduled"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                              : consult.status === "Declined"
                              ? "bg-red-500/10 text-red-400 border-red-500/20"
                              : "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                          }`}>
                            {consult.status}
                          </span>
                          <a
                            href={consult.meetLink || "https://meet.google.com"}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-[10px] tracking-widest uppercase bg-white hover:bg-accent text-black hover:text-white px-4 py-2 rounded-sm flex items-center gap-1.5 transition-all font-semibold"
                          >
                            Join Meet
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Booking Form Sidebar */}
              <div className="lg:col-span-4">
                <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                  <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-4 h-4 text-accent" />
                    <h5 className="font-display text-md font-bold text-white">
                      Book Strategic Sync
                    </h5>
                  </div>
                  <p className="font-sans text-xs text-text-muted leading-relaxed mb-4">
                    Lock in a direct Google Meet conference block with Saim &amp; Faiz Rasool to align design, technical deliverables, or pivot sprints.
                  </p>

                  <form onSubmit={handleBookConsultation} className="flex flex-col gap-3">
                    {bookingSuccess && (
                      <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 font-sans flex items-center gap-2">
                        <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        Conference block scheduled!
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">Sync Topic</label>
                      <input
                        type="text"
                        required
                        value={bookingTitle}
                        onChange={(e) => setBookingTitle(e.target.value)}
                        placeholder="e.g. Milestone 2 Figma Review"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">Conference Date</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans text-white"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">Sync Time (EST)</label>
                      <input
                        type="time"
                        required
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isBooking}
                      className="w-full bg-white hover:bg-accent text-black hover:text-white text-[10px] font-mono tracking-widest uppercase py-3.5 rounded mt-1 flex items-center justify-center gap-2 transition-all font-semibold cursor-pointer active:scale-95"
                    >
                      {isBooking ? "Booking Sync Slot..." : "LOCK CONFERENCE BLOCK"}
                    </button>
                  </form>
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 4: Services Database Management */}
          {activeTab === "services" && profile.role === "admin" && (
            <motion.div
              key="services-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Left Side: Services List Registry */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-accent" />
                    <h4 className="font-display text-lg font-bold text-text-primary">
                      Cloud Services Registry
                    </h4>
                  </div>
                  <span className="font-mono text-[10px] text-text-muted">
                    {services.length} ACTIVE SERVICES
                  </span>
                </div>

                {srvStatusMsg && srvStatusMsg.type === "success" && (
                  <div className="p-3 rounded bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-sans flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                    {srvStatusMsg.text}
                  </div>
                )}

                {srvStatusMsg && srvStatusMsg.type === "error" && (
                  <div className="p-3 rounded bg-red-500/10 border border-red-500/20 text-xs text-red-400 font-sans flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    {srvStatusMsg.text}
                  </div>
                )}

                {isLoadingServices ? (
                  <div className="border border-white/5 bg-[#111111]/30 rounded p-12 text-center flex flex-col items-center justify-center gap-3">
                    <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
                    <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">SYNCHRONIZING ACTIVE RECOGNITIONS...</span>
                  </div>
                ) : services.length === 0 ? (
                  <div className="border border-dashed border-white/10 p-12 text-center rounded">
                    <List className="w-8 h-8 mx-auto mb-3 text-white/20" />
                    <p className="font-sans text-sm text-text-muted mb-4">
                      No services are currently initialized in the database. Restore the original coordinates or create a custom service.
                    </p>
                    <button
                      onClick={handleResetServices}
                      className="font-mono text-[10px] tracking-widest uppercase bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-white/20 px-4 py-2 rounded transition-all"
                    >
                      Initialize Default Services
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-6">
                    {services.map((srv) => {
                      const isCurrentlyEditing = isEditingService?.id === srv.id;
                      return (
                        <div 
                          key={srv.id}
                          className={`bg-surface-elevated/40 border p-6 rounded transition-all duration-300 ${
                            isCurrentlyEditing 
                              ? "border-accent ring-1 ring-accent bg-accent/5" 
                              : "border-white/5 hover:border-white/10"
                          }`}
                        >
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-4 border-b border-white/5">
                            <div>
                              <div className="flex items-center gap-2">
                                <h5 className="font-display text-md font-bold text-white">
                                  {srv.title}
                                </h5>
                                <span className="font-mono text-[8px] px-1.5 py-0.5 bg-white/5 rounded text-accent tracking-wider uppercase border border-accent/20">
                                  ACTIVE
                                </span>
                              </div>
                              <span className="font-mono text-[9px] text-text-muted mt-0.5 block">
                                Collection Key ID: {srv.id}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditService(srv)}
                                className="p-2 text-text-muted hover:text-white hover:bg-white/5 rounded border border-white/5 hover:border-white/10 transition-all cursor-pointer"
                                title="Edit service coordinates"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteService(srv.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded border border-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
                                title="Purge from cloud database"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <p className="font-sans text-xs text-text-muted leading-relaxed mb-4">
                            {srv.description}
                          </p>

                          {/* Details bullets */}
                          {srv.details && srv.details.length > 0 && (
                            <div className="mb-4">
                              <span className="font-mono text-[9px] tracking-wider text-text-primary uppercase block mb-1.5">SERVICE DETAILS</span>
                              <ul className="list-disc pl-4 text-xs font-sans text-text-muted flex flex-col gap-1.5">
                                {srv.details.map((detail, idx) => (
                                  <li key={idx}>{detail}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Capabilities & Tech Stack badges */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-white/5">
                            {srv.capabilities && srv.capabilities.length > 0 && (
                              <div>
                                <span className="font-mono text-[8px] tracking-wider text-text-muted uppercase block mb-1.5">Core Offerings</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {srv.capabilities.map((cap, idx) => (
                                    <span key={idx} className="text-[9px] font-mono bg-white/5 border border-white/10 text-white/80 px-2 py-0.5 rounded">
                                      {cap}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {srv.techStack && srv.techStack.length > 0 && (
                              <div>
                                <span className="font-mono text-[8px] tracking-wider text-text-muted uppercase block mb-1.5">Technology Integration</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {srv.techStack.map((tech, idx) => (
                                    <span key={idx} className="text-[9px] font-mono bg-accent/10 border border-accent/20 text-accent px-2 py-0.5 rounded">
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Side: CRUD Workspace Controller */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Main Form container */}
                <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                  <div className="flex items-center gap-2 mb-4">
                    <PlusCircle className="w-4 h-4 text-accent" />
                    <h5 className="font-display text-md font-bold text-white">
                      {isEditingService ? "Refine Field Coordinates" : "Register Custom Service"}
                    </h5>
                  </div>
                  <p className="font-sans text-xs text-text-muted leading-relaxed mb-6">
                    {isEditingService 
                      ? "Modifying service specifications. Coordinates will propagate dynamically onto the landing services grid in real time."
                      : "Create and deploy a custom capabilities module. All parameters register in the Supabase database immediately."
                    }
                  </p>

                  <form onSubmit={isEditingService ? handleUpdateService : handleAddService} className="flex flex-col gap-4">
                    
                    {/* ID Field (Only editable in add mode) */}
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">
                        Service ID Key
                      </label>
                      <input
                        type="text"
                        required
                        disabled={!!isEditingService}
                        value={srvId}
                        onChange={(e) => setSrvId(e.target.value)}
                        placeholder="e.g. mobile-apps-development"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-mono disabled:opacity-40"
                      />
                      {!isEditingService && (
                        <span className="font-mono text-[8px] text-text-muted">Will be converted to kebab-case slug</span>
                      )}
                    </div>

                    {/* Title */}
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">
                        Service Title
                      </label>
                      <input
                        type="text"
                        required
                        value={srvTitle}
                        onChange={(e) => setSrvTitle(e.target.value)}
                        placeholder="e.g. Native Mobile Applications"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans"
                      />
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">
                        Core Description
                      </label>
                      <textarea
                        required
                        rows={3}
                        value={srvDescription}
                        onChange={(e) => setSrvDescription(e.target.value)}
                        placeholder="Explain the overarching value and mission statement of this capability..."
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans resize-none"
                      />
                    </div>

                    {/* Details (each line) */}
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">
                        Service Bullet Details (One Per Line)
                      </label>
                      <textarea
                        rows={3}
                        value={srvDetails}
                        onChange={(e) => setSrvDetails(e.target.value)}
                        placeholder="High fidelity design mockups&#10;Continuous performance audits&#10;Cross-platform native code"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans resize-none"
                      />
                    </div>

                    {/* Capabilities (each line) */}
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">
                        Core Offerings / Sub-Capabilities (One Per Line)
                      </label>
                      <textarea
                        rows={3}
                        value={srvCapabilities}
                        onChange={(e) => setSrvCapabilities(e.target.value)}
                        placeholder="iOS App Development&#10;Android App Development&#10;App Store Optimization"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans resize-none"
                      />
                    </div>

                    {/* Tech Stack */}
                    <div className="flex flex-col gap-1">
                      <label className="font-mono text-[9px] text-text-muted uppercase">
                        Technologies (Comma Separated)
                      </label>
                      <input
                        type="text"
                        value={srvTechStack}
                        onChange={(e) => setSrvTechStack(e.target.value)}
                        placeholder="React Native, Swift, Kotlin, Firebase"
                        className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans"
                      />
                    </div>

                    {/* Submit / Cancel row */}
                    <div className="flex flex-col sm:flex-row gap-2 mt-2">
                      <button
                        type="submit"
                        className="flex-1 bg-white hover:bg-accent text-black hover:text-white text-[10px] font-mono tracking-widest uppercase py-3 rounded mt-1 flex items-center justify-center gap-2 transition-all font-semibold cursor-pointer active:scale-95"
                      >
                        {isEditingService ? "APPLY SPECIFICATIONS" : "REGISTER TO DATABASE"}
                      </button>
                      {isEditingService && (
                        <button
                          type="button"
                          onClick={startAddService}
                          className="px-4 bg-transparent border border-white/10 hover:border-white/20 text-white text-[10px] font-mono tracking-widest uppercase py-3 rounded mt-1 flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>

                  </form>
                </div>

                {/* Database Actions card */}
                <div className="bg-[#111111]/40 border border-white/5 p-6 rounded-md">
                  <div className="flex items-center gap-2 mb-3">
                    <RefreshCw className="w-4 h-4 text-text-muted" />
                    <h5 className="font-display text-sm font-bold text-white">
                      System Database Tools
                    </h5>
                  </div>
                  <p className="font-sans text-xs text-text-muted leading-relaxed mb-4">
                    Need to return to standard parameters? You can clear all custom coordinates and overwrite the Supabase database table back to agency defaults.
                  </p>

                  <button
                    onClick={handleResetServices}
                    className="w-full font-mono text-[9px] tracking-widest uppercase border border-red-500/20 text-red-400 hover:text-white hover:bg-red-500 hover:border-transparent py-3 rounded transition-all cursor-pointer font-semibold"
                  >
                    RESTORE ORIGINAL DEFAULTS
                  </button>
                </div>

              </div>

            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {confirmModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/10 max-w-md w-full p-6 rounded shadow-2xl flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2 text-red-400">
              <AlertCircle className="w-5 h-5 animate-pulse" />
              <h4 className="font-display text-sm font-bold tracking-wider uppercase text-white">{confirmModal.title}</h4>
            </div>
            <p className="font-sans text-xs text-text-muted leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 bg-transparent hover:bg-white/5 border border-white/10 rounded font-mono text-[9px] tracking-wider uppercase text-text-muted hover:text-white cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const action = confirmModal.onConfirm;
                  setConfirmModal(null);
                  await action();
                }}
                className={`px-4 py-2 rounded font-mono text-[9px] tracking-wider uppercase cursor-pointer transition-all font-semibold ${
                  confirmModal.isDestructive !== false
                    ? "bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20"
                    : "bg-accent/10 hover:bg-accent text-accent hover:text-black border border-accent/20"
                }`}
              >
                {confirmModal.confirmText || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
