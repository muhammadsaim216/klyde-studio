import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import RichTextEditor from "./RichTextEditor";
import AdminContactInbox from "./AdminContactInbox";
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
  User,
  Sliders,
  Eye,
  Settings,
  BookOpen,
  ArrowLeftRight,
  PlusCircle as PlusIcon,
  Layers,
  CheckSquare,
  Square,
  TrendingUp,
  X as CloseIcon
} from "lucide-react";
import { 
  ServiceDetail, 
  WorkspaceProject, 
  WorkspaceConsultation, 
  BlogArticle, 
  PortfolioProject,
  DeliverableStream,
  Deliverable,
  StreamStatus,
  ProjectPhase
} from "../types";
import { 
  addService,
  updateService,
  deleteService,
  resetServicesToDefault,
  fetchServices,
  updateClientProject,
  deleteClientProject,
  fetchClientProjects,
  updateConsultation,
  deleteConsultation,
  fetchConsultationsAll,
  addBlog,
  updateBlog,
  deleteBlog,
  fetchBlogs,
  addPublicProject,
  updatePublicProject,
  deletePublicProject,
  fetchProjects,
  fetchAllUsers,
  fetchDeliverableStreams,
  addDeliverableStream,
  updateDeliverableStream,
  deleteDeliverableStream,
  fetchDeliverables,
  addDeliverable,
  updateDeliverable,
  deleteDeliverable
} from "../lib/db";

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
  onBackToClient: () => void;
}

export default function AdminDashboard({ user, onLogout, onBackToClient }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"inquiries" | "consultations" | "projects" | "services" | "public_projects" | "blogs">("inquiries");

  // Collections state
  const [consultations, setConsultations] = useState<WorkspaceConsultation[]>([]);
  const [clientProjects, setClientProjects] = useState<WorkspaceProject[]>([]);
  const [services, setServices] = useState<ServiceDetail[]>([]);
  const [publicProjects, setPublicProjects] = useState<PortfolioProject[]>([]);
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);

  // Deliverables system state
  const [usersList, setUsersList] = useState<any[]>([]);
  const [deliverableStreams, setDeliverableStreams] = useState<DeliverableStream[]>([]);
  const [selectedStreamForMilestones, setSelectedStreamForMilestones] = useState<DeliverableStream | null>(null);
  const [deliverablesForSelectedStream, setDeliverablesForSelectedStream] = useState<Deliverable[]>([]);
  const selectedStreamIdRef = React.useRef<string | null>(null);

  useEffect(() => {
    selectedStreamIdRef.current = selectedStreamForMilestones ? selectedStreamForMilestones.id : null;
  }, [selectedStreamForMilestones]);

  // Stream form state
  const [isAddingStream, setIsAddingStream] = useState(false);
  const [isEditingStream, setIsEditingStream] = useState<DeliverableStream | null>(null);
  const [streamTitle, setStreamTitle] = useState("");
  const [streamDesc, setStreamDesc] = useState("");
  const [streamStatus, setStreamStatus] = useState<StreamStatus>("Active");
  const [streamPhase, setStreamPhase] = useState<ProjectPhase>("Briefing");
  const [streamProgress, setStreamProgress] = useState(0);
  const [streamStartDate, setStreamStartDate] = useState("");
  const [streamTargetDate, setStreamTargetDate] = useState("");
  const [streamClientId, setStreamClientId] = useState("");
  const [streamProjectId, setStreamProjectId] = useState("");

  // Milestone form state
  const [isAddingMilestone, setIsAddingMilestone] = useState(false);
  const [isEditingMilestone, setIsEditingMilestone] = useState<Deliverable | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [milestoneDesc, setMilestoneDesc] = useState("");
  const [milestoneStatus, setMilestoneStatus] = useState<"Pending" | "Active" | "Completed" | "Cancelled">("Pending");
  const [milestoneDueDate, setMilestoneDueDate] = useState("");
  const [milestoneSortOrder, setMilestoneSortOrder] = useState(0);

  // Loading indicator states
  const [isLoading, setIsLoading] = useState(true);

  // Status message
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Custom non-blocking confirm modal state
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void | Promise<void>;
  } | null>(null);

  // Edit / Form states
  const [isEditingProj, setIsEditingProj] = useState<WorkspaceProject | null>(null);
  const [projProgress, setProjProgress] = useState(0);
  const [projStatus, setProjStatus] = useState<WorkspaceProject["status"]>("Briefing");
  const [projDeadline, setProjDeadline] = useState("");
  const [projPrototype, setProjPrototype] = useState("");

  const [isEditingConsult, setIsEditingConsult] = useState<WorkspaceConsultation | null>(null);
  const [consultDate, setConsultDate] = useState("");
  const [consultTime, setConsultTime] = useState("");
  const [consultMeet, setConsultMeet] = useState("");

  const [isAddingService, setIsAddingService] = useState(false);
  const [isEditingService, setIsEditingService] = useState<ServiceDetail | null>(null);
  const [srvId, setSrvId] = useState("");
  const [srvTitle, setSrvTitle] = useState("");
  const [srvDesc, setSrvDesc] = useState("");
  const [srvDetails, setSrvDetails] = useState("");
  const [srvCaps, setSrvCaps] = useState("");
  const [srvTech, setSrvTech] = useState("");

  const [isAddingPubProj, setIsAddingPubProj] = useState(false);
  const [isEditingPubProj, setIsEditingPubProj] = useState<PortfolioProject | null>(null);
  const [pubProjId, setPubProjId] = useState("");
  const [pubProjTitle, setPubProjTitle] = useState("");
  const [pubProjCategory, setPubProjCategory] = useState("");
  const [pubProjDesc, setPubProjDesc] = useState("");
  const [pubProjTech, setPubProjTech] = useState("");
  const [pubProjImageUrl, setPubProjImageUrl] = useState("");

  const [isAddingBlog, setIsAddingBlog] = useState(false);
  const [isEditingBlog, setIsEditingBlog] = useState<BlogArticle | null>(null);
  const [blogId, setBlogId] = useState("");
  const [blogTitle, setBlogTitle] = useState("");
  const [blogExcerpt, setBlogExcerpt] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogCategory, setBlogCategory] = useState("");
  const [blogAuthor, setBlogAuthor] = useState("Faiz Rasool");
  const [blogImageUrl, setBlogImageUrl] = useState("");
  const [blogReadTime, setBlogReadTime] = useState("5 min read");
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCover(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { data, error } = await supabase.storage
        .from('blogs')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      let publicUrl = "";
      if (error) {
        console.warn("Upload to 'blogs' failed, trying 'portfolio':", error);
        const { data: fallbackData, error: fallbackError } = await supabase.storage
          .from('portfolio')
          .upload(filePath, file, { cacheControl: '3600', upsert: false });

        if (fallbackError) {
          throw fallbackError;
        }
        const { data: urlData } = supabase.storage.from('portfolio').getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      } else {
        const { data: urlData } = supabase.storage.from('blogs').getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      }

      setBlogImageUrl(publicUrl);
      triggerStatus("success", "Cover image uploaded successfully to storage.");
    } catch (err: any) {
      console.error("Cover upload error:", err);
      triggerStatus("error", `Upload failed: ${err.message || 'Check storage buckets'}`);
    } finally {
      setIsUploadingCover(false);
    }
  };

  // Real-time or fetching triggers
  useEffect(() => {
    let isMounted = true;

    const loadAllData = async () => {
      setIsLoading(true);
      try {
        const [srvs, clientProjs, consults, pubProjs, blgs, usrs, streams] = await Promise.all([
          fetchServices(),
          fetchClientProjects(),
          fetchConsultationsAll(),
          fetchProjects(),
          fetchBlogs(),
          fetchAllUsers(),
          fetchDeliverableStreams()
        ]);

        if (isMounted) {
          setServices(srvs);
          setClientProjects(clientProjs);
          setConsultations(consults);
          setPublicProjects(pubProjs);
          setBlogs(blgs);
          setUsersList(usrs);
          setDeliverableStreams(streams);
        }
      } catch (err) {
        console.error("Failed to load admin dashboard coordinates:", err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadAllData();

    // Subscribe to consultations & messages for dynamic notifications
    const channelConsults = supabase.channel('consultations_all_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'consultations' }, () => {
        fetchConsultationsAll().then(data => isMounted && setConsultations(data));
      })
      .subscribe();

    const channelProjects = supabase.channel('projects_all_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, () => {
        fetchClientProjects().then(data => isMounted && setClientProjects(data));
      })
      .subscribe();

    const channelServices = supabase.channel('services_all_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'public_services' }, () => {
        fetchServices().then(data => isMounted && setServices(data));
      })
      .subscribe();

    const channelStreams = supabase.channel('streams_all_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliverable_streams' }, () => {
        fetchDeliverableStreams().then(data => isMounted && setDeliverableStreams(data));
      })
      .subscribe();

    const channelDeliverables = supabase.channel('deliverables_all_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliverables' }, () => {
        if (isMounted && selectedStreamIdRef.current) {
          fetchDeliverables(selectedStreamIdRef.current).then(data => isMounted && setDeliverablesForSelectedStream(data));
        }
      })
      .subscribe();

    return () => {
      isMounted = false;
      channelConsults.unsubscribe();
      channelProjects.unsubscribe();
      channelServices.unsubscribe();
      channelStreams.unsubscribe();
      channelDeliverables.unsubscribe();
    };
  }, []);

  const triggerStatus = (type: "success" | "error", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  // Consultation approval workflow
  const handleApproveConsultation = async (consult: WorkspaceConsultation) => {
    try {
      await updateConsultation(consult.id, {
        status: "Approved",
        meetLink: consult.meetLink || "https://meet.google.com/abc-defg-hij"
      });

      // Automatically post matching validation message to the client's panel
      await supabase.from("messages").insert({
        userUid: consult.userUid,
        senderName: "Klyde Desk",
        senderRole: "Automated Scheduler",
        message: `Booking Confirmed: Muhammad Saim & Faiz Rasool are locked in for your "${consult.title}" strategy sync on ${consult.date} at ${consult.time} EST. Use the "Join Meet" link to enter the board coordinates.`,
        timestamp: new Date().toISOString()
      });

      triggerStatus("success", "Synchronization request approved and confirmed.");
    } catch (err) {
      triggerStatus("error", "Failed to update synchronization status.");
    }
  };

  const handleUpdateConsultationDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingConsult) return;

    try {
      await updateConsultation(isEditingConsult.id, {
        date: consultDate,
        time: consultTime,
        meetLink: consultMeet,
        status: "Rescheduled"
      });

      await supabase.from("messages").insert({
        userUid: isEditingConsult.userUid,
        senderName: "Klyde Desk",
        senderRole: "Automated Scheduler",
        message: `Sync Updated: Saim & Faiz Rasool updated the parameters for your "${isEditingConsult.title}" sync. New block: ${consultDate} at ${consultTime} EST. Google Meet link synchronized.`,
        timestamp: new Date().toISOString()
      });

      setIsEditingConsult(null);
      triggerStatus("success", "Consultation parameter details saved successfully.");
    } catch (err) {
      triggerStatus("error", "Failed to update consultation variables.");
    }
  };

  const handleDeleteConsult = (id: string) => {
    setConfirmModal({
      title: "Purge Consultation Record",
      message: "Are you sure you want to purge this consultation booking entirely from the registry? This action cannot be undone.",
      confirmText: "Purge Record",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteConsultation(id);
          triggerStatus("success", "Consultation coordinate purged from the registry.");
        } catch (err) {
          triggerStatus("error", "Failed to purge consultation.");
        }
      }
    });
  };

  // Client project pipeline management
  const handleSelectEditProject = (proj: WorkspaceProject) => {
    setIsEditingProj(proj);
    setProjProgress(proj.progress);
    setProjStatus(proj.status);
    setProjDeadline(proj.deadline);
    setProjPrototype(proj.prototypeLink || "");
  };

  const handleUpdateProjectPipeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingProj) return;

    try {
      await updateClientProject(isEditingProj.id, {
        progress: Number(projProgress),
        status: projStatus,
        deadline: projDeadline,
        prototypeLink: projPrototype
      });

      // Post update alert inside client thread
      await supabase.from("messages").insert({
        userUid: isEditingProj.clientUid,
        senderName: "Klyde System",
        senderRole: "Automated Desk",
        message: `Pipeline Alert: Saim & Faiz Rasool updated your "${isEditingProj.name}" stream coordinates. Phase: ${projStatus} | Velocity: ${projProgress}%. Target Coordinates: ${projDeadline}.`,
        timestamp: new Date().toISOString()
      });

      setIsEditingProj(null);
      triggerStatus("success", "Client deliverable stream updated successfully.");
    } catch (err) {
      triggerStatus("error", "Failed to adjust stream pipeline.");
    }
  };

  const handleDeleteClientProj = (id: string) => {
    setConfirmModal({
      title: "Delete Client Workspace Stream",
      message: "Are you sure you want to delete this workspace project from the client's view? This will completely clear the milestone tracking stream.",
      confirmText: "Delete Workspace Project",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteClientProject(id);
          triggerStatus("success", "Workspace project successfully deleted.");
        } catch (err) {
          triggerStatus("error", "Failed to delete client project.");
        }
      }
    });
  };

  // ==========================================
  // DELIVERABLE STREAMS & MILESTONES CRUD
  // ==========================================

  const handleStartAddStream = () => {
    setIsAddingStream(true);
    setIsEditingStream(null);
    setStreamTitle("");
    setStreamDesc("");
    setStreamStatus("Active");
    setStreamPhase("Briefing");
    setStreamProgress(0);
    setStreamStartDate(new Date().toISOString().split("T")[0]);
    setStreamTargetDate("");
    setStreamClientId("");
    setStreamProjectId("");
  };

  const handleSelectEditStream = (stream: DeliverableStream) => {
    setIsEditingStream(stream);
    setIsAddingStream(false);
    setStreamTitle(stream.title);
    setStreamDesc(stream.description);
    setStreamStatus(stream.status);
    setStreamPhase(stream.current_phase);
    setStreamProgress(stream.progress_percentage);
    setStreamStartDate(stream.start_date || "");
    setStreamTargetDate(stream.target_date || "");
    setStreamClientId(stream.client_id || "");
    setStreamProjectId(stream.project_id || "");
  };

  const handleSaveStream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!streamTitle.trim()) {
      triggerStatus("error", "Stream title is required.");
      return;
    }

    const payload = {
      title: streamTitle,
      description: streamDesc,
      status: streamStatus,
      current_phase: streamPhase,
      progress_percentage: Number(streamProgress),
      start_date: streamStartDate,
      target_date: streamTargetDate,
      client_id: streamClientId || null,
      project_id: streamProjectId || null
    };

    try {
      if (isEditingStream) {
        await updateDeliverableStream(isEditingStream.id, payload);
        triggerStatus("success", "Deliverable stream updated successfully.");
        setIsEditingStream(null);
      } else {
        await addDeliverableStream(payload);
        triggerStatus("success", "Deliverable stream created successfully.");
        setIsAddingStream(false);
      }
      const streams = await fetchDeliverableStreams();
      setDeliverableStreams(streams);
    } catch (err) {
      console.error("Error saving stream:", err);
      triggerStatus("error", "Failed to save deliverable stream.");
    }
  };

  const handleDeleteStreamClick = (id: string) => {
    setConfirmModal({
      title: "Delete Deliverable Stream",
      message: "Are you sure you want to delete this deliverable stream? This will permanently delete all related milestones and deliverables.",
      confirmText: "Delete Stream",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteDeliverableStream(id);
          triggerStatus("success", "Deliverable stream successfully deleted.");
          const streams = await fetchDeliverableStreams();
          setDeliverableStreams(streams);
          if (selectedStreamForMilestones?.id === id) {
            setSelectedStreamForMilestones(null);
            setDeliverablesForSelectedStream([]);
          }
        } catch (err) {
          triggerStatus("error", "Failed to delete deliverable stream.");
        }
      }
    });
  };

  const handleSelectStreamForMilestones = async (stream: DeliverableStream) => {
    setSelectedStreamForMilestones(stream);
    try {
      const milestones = await fetchDeliverables(stream.id);
      setDeliverablesForSelectedStream(milestones);
    } catch (err) {
      console.error("Error loading deliverables:", err);
    }
  };

  const handleStartAddMilestone = () => {
    setIsAddingMilestone(true);
    setIsEditingMilestone(null);
    setMilestoneTitle("");
    setMilestoneDesc("");
    setMilestoneStatus("Pending");
    setMilestoneDueDate("");
    setMilestoneSortOrder(deliverablesForSelectedStream.length);
  };

  const handleSelectEditMilestone = (milestone: Deliverable) => {
    setIsEditingMilestone(milestone);
    setIsAddingMilestone(false);
    setMilestoneTitle(milestone.title);
    setMilestoneDesc(milestone.description || "");
    setMilestoneStatus(milestone.status);
    setMilestoneDueDate(milestone.due_date || "");
    setMilestoneSortOrder(milestone.sort_order);
  };

  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStreamForMilestones) return;
    if (!milestoneTitle.trim()) {
      triggerStatus("error", "Milestone title is required.");
      return;
    }

    const payload: any = {
      stream_id: selectedStreamForMilestones.id,
      title: milestoneTitle,
      description: milestoneDesc,
      status: milestoneStatus,
      due_date: milestoneDueDate,
      sort_order: Number(milestoneSortOrder),
      completed_at: milestoneStatus === "Completed" ? new Date().toISOString() : null
    };

    try {
      if (isEditingMilestone) {
        await updateDeliverable(isEditingMilestone.id, payload);
        triggerStatus("success", "Milestone updated successfully.");
        setIsEditingMilestone(null);
      } else {
        await addDeliverable(payload);
        triggerStatus("success", "Milestone added successfully.");
        setIsAddingMilestone(false);
      }
      const milestones = await fetchDeliverables(selectedStreamForMilestones.id);
      setDeliverablesForSelectedStream(milestones);
    } catch (err) {
      console.error("Error saving milestone:", err);
      triggerStatus("error", "Failed to save milestone.");
    }
  };

  const handleDeleteMilestoneClick = (id: string) => {
    if (!selectedStreamForMilestones) return;
    setConfirmModal({
      title: "Delete Milestone",
      message: "Are you sure you want to delete this milestone deliverable?",
      confirmText: "Delete Milestone",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteDeliverable(id);
          triggerStatus("success", "Milestone deleted successfully.");
          const milestones = await fetchDeliverables(selectedStreamForMilestones.id);
          setDeliverablesForSelectedStream(milestones);
        } catch (err) {
          triggerStatus("error", "Failed to delete milestone.");
        }
      }
    });
  };

  // Services CRUD operations
  const handleStartAddService = () => {
    setIsAddingService(true);
    setIsEditingService(null);
    setSrvId("");
    setSrvTitle("");
    setSrvDesc("");
    setSrvDetails("");
    setSrvCaps("");
    setSrvTech("");
  };

  const handleSelectEditService = (srv: ServiceDetail) => {
    setIsEditingService(srv);
    setIsAddingService(false);
    setSrvId(srv.id);
    setSrvTitle(srv.title);
    setSrvDesc(srv.description);
    setSrvDetails(srv.details.join("\n"));
    setSrvCaps(srv.capabilities.join("\n"));
    setSrvTech(srv.techStack.join(", "));
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvId.trim() || !srvTitle.trim()) {
      triggerStatus("error", "Collection key ID and Service Title are required coordinates.");
      return;
    }

    const cleanId = srvId.trim().toLowerCase().replace(/\s+/g, "-");
    const formattedSrv: ServiceDetail = {
      id: cleanId,
      title: srvTitle.trim(),
      description: srvDesc.trim(),
      details: srvDetails.split("\n").map(l => l.trim()).filter(Boolean),
      capabilities: srvCaps.split("\n").map(l => l.trim()).filter(Boolean),
      techStack: srvTech.split(",").map(t => t.trim()).filter(Boolean)
    };

    try {
      if (isAddingService) {
        await addService(formattedSrv);
        triggerStatus("success", "New specialized capability added to database.");
      } else {
        await updateService(cleanId, formattedSrv);
        triggerStatus("success", "Capability details modified.");
      }
      setIsAddingService(false);
      setIsEditingService(null);
      const data = await fetchServices();
      setServices(data);
    } catch (err) {
      triggerStatus("error", "Failed to write service updates to database.");
    }
  };

  const handleDeleteServiceItem = (id: string) => {
    setConfirmModal({
      title: "Purge Service Capability",
      message: "Are you sure you want to purge this specialized service coordinate from the global registry? This will affect the public home page services section immediately.",
      confirmText: "Purge Service",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteService(id);
          triggerStatus("success", "Service coordinate deleted.");
          const data = await fetchServices();
          setServices(data);
        } catch (err) {
          triggerStatus("error", "Failed to purge service.");
        }
      }
    });
  };

  const handleResetServicesAll = () => {
    setConfirmModal({
      title: "Reset Global Blueprints",
      message: "This will restore the original high-performance agency service definitions and overwrite any custom adjustments. Proceed?",
      confirmText: "Restore Defaults",
      isDestructive: false,
      onConfirm: async () => {
        try {
          await resetServicesToDefault();
          triggerStatus("success", "Agency defaults successfully restored.");
          const data = await fetchServices();
          setServices(data);
        } catch (err) {
          triggerStatus("error", "Failed to restore defaults.");
        }
      }
    });
  };

  // Public Portfolio Projects CRUD
  const handleStartAddPubProj = () => {
    setIsAddingPubProj(true);
    setIsEditingPubProj(null);
    setPubProjId("");
    setPubProjTitle("");
    setPubProjCategory("");
    setPubProjDesc("");
    setPubProjTech("");
    setPubProjImageUrl("");
  };

  const handleSelectEditPubProj = (proj: PortfolioProject) => {
    setIsEditingPubProj(proj);
    setIsAddingPubProj(false);
    setPubProjId(proj.id);
    setPubProjTitle(proj.title);
    setPubProjCategory(proj.category);
    setPubProjDesc(proj.description);
    setPubProjTech(proj.technologies.join(", "));
    setPubProjImageUrl(proj.imageUrl || "");
  };

  const handleSavePubProj = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pubProjId.trim() || !pubProjTitle.trim()) {
      triggerStatus("error", "Project ID and Title are required coordinates.");
      return;
    }

    const cleanId = pubProjId.trim().toLowerCase().replace(/\s+/g, "-");
    const formattedPub: PortfolioProject = {
      id: cleanId,
      title: pubProjTitle.trim(),
      category: pubProjCategory.trim() || "Web App",
      description: pubProjDesc.trim(),
      technologies: pubProjTech.split(",").map(t => t.trim()).filter(Boolean),
      imageUrl: pubProjImageUrl.trim() || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80"
    };

    try {
      await addPublicProject(formattedPub);
      setIsAddingPubProj(false);
      setIsEditingPubProj(null);
      triggerStatus("success", "Public portfolio parameters synced successfully.");
      const data = await fetchProjects();
      setPublicProjects(data);
    } catch (err) {
      triggerStatus("error", "Failed to sync public portfolio build.");
    }
  };

  const handleDeletePubProjItem = (id: string) => {
    setConfirmModal({
      title: "Remove Showcase Portfolio Project",
      message: "Are you sure you want to remove this project build from the home page portfolio showcase list? This action deletes it from Firestore.",
      confirmText: "Remove Project",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deletePublicProject(id);
          triggerStatus("success", "Portfolio build successfully purged.");
          const data = await fetchProjects();
          setPublicProjects(data);
        } catch (err) {
          triggerStatus("error", "Failed to purge project build.");
        }
      }
    });
  };

  // Blogs CRUD
  const handleStartAddBlog = () => {
    setIsAddingBlog(true);
    setIsEditingBlog(null);
    setBlogId("");
    setBlogTitle("");
    setBlogExcerpt("");
    setBlogContent("");
    setBlogCategory("");
    setBlogAuthor("Faiz Rasool");
    setBlogImageUrl("");
    setBlogReadTime("5 min read");
  };

  const handleSelectEditBlog = (blog: BlogArticle) => {
    setIsEditingBlog(blog);
    setIsAddingBlog(false);
    setBlogId(blog.id);
    setBlogTitle(blog.title);
    setBlogExcerpt(blog.excerpt);
    setBlogContent(blog.content);
    setBlogCategory(blog.category);
    setBlogAuthor(blog.author);
    setBlogImageUrl(blog.imageUrl || "");
    setBlogReadTime(blog.readTime || "5 min read");
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogId.trim() || !blogTitle.trim() || !blogContent.trim()) {
      triggerStatus("error", "Blog key ID, Title, and Article Content are critical variables.");
      return;
    }

    const cleanId = blogId.trim().toLowerCase().replace(/\s+/g, "-");
    const formattedBlog: BlogArticle = {
      id: cleanId,
      title: blogTitle.trim(),
      slug: cleanId,
      excerpt: blogExcerpt.trim() || "Strategic insights inside Klyde Systems.",
      content: blogContent,
      category: blogCategory.trim() || "Technology",
      imageUrl: blogImageUrl.trim() || "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      author: blogAuthor,
      publishedAt: isEditingBlog ? isEditingBlog.publishedAt : new Date().toISOString(),
      readTime: blogReadTime.trim() || "5 min read"
    };

    try {
      if (isEditingBlog) {
        await updateBlog(isEditingBlog.id, formattedBlog);
        triggerStatus("success", "Dynamic publication successfully updated.");
      } else {
        await addBlog(formattedBlog);
        triggerStatus("success", "Dynamic publication synchronized and posted.");
      }
      setIsAddingBlog(false);
      setIsEditingBlog(null);
      const data = await fetchBlogs();
      setBlogs(data);
    } catch (err) {
      triggerStatus("error", "Failed to save dynamic article coordinates.");
    }
  };

  const handleDeleteBlogItem = (id: string) => {
    setConfirmModal({
      title: "Erase Blog Publication",
      message: "Are you sure you want to erase this publication and dynamic blog completely? This will immediately remove it from the public insights journal grid.",
      confirmText: "Erase Publication",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await deleteBlog(id);
          triggerStatus("success", "Blog publication successfully erased.");
          const data = await fetchBlogs();
          setBlogs(data);
        } catch (err) {
          triggerStatus("error", "Failed to delete publication.");
        }
      }
    });
  };

  return (
    <div className="w-full flex flex-col gap-8 min-h-[600px]">
      
      {/* Top Welcome Control Card */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#111111]/80 border border-accent/20 p-6 rounded-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex flex-col gap-1 z-10">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-accent" />
            <span className="font-mono text-[9px] tracking-[0.25em] text-accent uppercase">
              STUDIO ADMINISTRATIVE CORE
            </span>
          </div>
          <h3 className="font-display text-2xl font-black text-text-primary">
            Saim &amp; Faiz Rasool Panel
          </h3>
          <p className="font-sans text-xs text-text-muted">
            Admin Workspace Node: <span className="text-white font-medium">{user.email}</span> (Sandbox Unlocked)
          </p>
        </div>

        <div className="flex flex-wrap gap-2 z-10">
          <button
            onClick={onBackToClient}
            className="font-mono text-[10px] tracking-widest uppercase text-accent hover:text-white px-4 py-2 border border-accent/20 hover:bg-accent/10 rounded flex items-center gap-2 transition-all cursor-pointer font-semibold"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Switch to Client view
          </button>
          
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
        {[
          { key: "inquiries", label: "Contacts & Inquiries", badge: 0 },
          { key: "consultations", label: "Consultations Syncs", badge: consultations.filter(c => c.status === "Pending").length },
          { key: "projects", label: "Deliverable Streams", badge: deliverableStreams.length },
          { key: "services", label: "Services DB", badge: services.length },
          { key: "public_projects", label: "Portfolio Works", badge: publicProjects.length },
          { key: "blogs", label: "Insights Publications", badge: blogs.length }
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key as any);
                setIsEditingProj(null);
                setIsEditingConsult(null);
                setIsAddingService(false);
                setIsEditingService(null);
                setIsAddingPubProj(false);
                setIsEditingPubProj(null);
                setIsAddingBlog(false);
                setIsEditingBlog(null);
                setIsAddingStream(false);
                setIsEditingStream(null);
                setSelectedStreamForMilestones(null);
                setIsAddingMilestone(false);
                setIsEditingMilestone(null);
              }}
              className={`px-5 py-3.5 font-mono text-xs tracking-widest uppercase transition-all relative border-b-2 cursor-pointer focus:outline-none whitespace-nowrap ${
                isActive 
                  ? "text-accent border-accent font-semibold" 
                  : "text-text-muted border-transparent hover:text-text-primary hover:border-white/10"
              }`}
            >
              {tab.label}
              {tab.badge > 0 && (
                <span className={`ml-1.5 px-1.5 py-0.5 text-[8px] font-sans font-bold rounded-full ${
                  tab.key === "consultations" && consultations.some(c => c.status === "Pending")
                    ? "bg-amber-500 text-black"
                    : "bg-accent text-white"
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Primary Workspace Window */}
      <div className="min-h-[400px]">
        {statusMsg && (
          <div className={`p-4 rounded mb-6 text-xs font-sans border flex items-center gap-2 ${
            statusMsg.type === "success" 
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
              : "bg-red-500/10 border-red-500/20 text-red-400"
          }`}>
            {statusMsg.type === "success" ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
            {statusMsg.text}
          </div>
        )}

        {isLoading ? (
          <div className="border border-white/5 bg-[#111111]/30 rounded p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
            <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">LOADS ADMIN SYSTEM STATE...</span>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* TAB 0: Contacts & Inquiries Admin Inbox */}
            {activeTab === "inquiries" && (
              <motion.div
                key="inquiries"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <AdminContactInbox 
                  adminUser={user} 
                  onTriggerStatus={(type, text) => triggerStatus(type, text)} 
                />
              </motion.div>
            )}

            {/* TAB 1: Consultations Scheduler Approvals */}
            {activeTab === "consultations" && (
              <motion.div
                key="consultations"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {/* List block */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-display text-base font-bold text-white">Client Booking Queries</h4>
                    <span className="font-mono text-[10px] text-text-muted uppercase">{consultations.length} total</span>
                  </div>

                  {consultations.length === 0 ? (
                    <div className="border border-dashed border-white/10 p-12 text-center rounded">
                      <Calendar className="w-8 h-8 mx-auto mb-3 text-white/20" />
                      <p className="font-sans text-xs text-text-muted">No consultations requests currently in the database logs.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {consultations.map((consult) => {
                        const isPending = consult.status === "Pending";
                        const isCurrentlyEditing = isEditingConsult?.id === consult.id;
                        return (
                          <div 
                            key={consult.id}
                            className={`bg-surface-elevated/40 border p-5 rounded-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all ${
                              isCurrentlyEditing 
                                ? "border-accent ring-1 ring-accent" 
                                : isPending 
                                ? "border-amber-500/20 bg-amber-500/[0.02] hover:border-amber-500/30" 
                                : "border-white/5 hover:border-white/10"
                            }`}
                          >
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h5 className="font-display text-sm font-bold text-white">
                                  {consult.title}
                                </h5>
                                <span className={`text-[8px] font-mono tracking-wider uppercase px-1.5 py-0.5 rounded border ${
                                  isPending 
                                    ? "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse" 
                                    : consult.status === "Approved" || consult.status === "Scheduled"
                                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                    : "bg-red-500/10 text-red-400 border-red-500/20"
                                }`}>
                                  {consult.status}
                                </span>
                              </div>
                              <p className="font-sans text-xs text-text-muted mt-1 leading-relaxed">
                                Client: <span className="text-white font-medium">{consult.clientName || "Unknown Partner"}</span> | Company: <span className="text-white font-medium">{consult.clientCompany || "Elite Corp"}</span>
                              </p>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 font-mono text-[10px] text-text-muted">
                                <span>Requested Date: <strong className="text-white font-normal">{consult.date}</strong></span>
                                <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
                                <span>Time: <strong className="text-white font-normal">{consult.time} EST</strong></span>
                                {consult.meetLink && (
                                  <>
                                    <span className="w-1.5 h-1.5 rounded-full bg-white/10"></span>
                                    <a href={consult.meetLink} target="_blank" rel="noreferrer" className="text-accent flex items-center gap-0.5 hover:underline">
                                      Meet Room <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {isPending && (
                                <button
                                  onClick={() => handleApproveConsultation(consult)}
                                  className="font-mono text-[10px] tracking-widest bg-emerald-500 hover:bg-emerald-600 text-black px-4 py-2 rounded-sm font-semibold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  Approve
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  setIsEditingConsult(consult);
                                  setConsultDate(consult.date);
                                  setConsultTime(consult.time);
                                  setConsultMeet(consult.meetLink || "");
                                }}
                                className="p-2 text-text-muted hover:text-white hover:bg-white/5 rounded border border-white/5 hover:border-white/10 transition-all cursor-pointer"
                                title="Reschedule or update links"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteConsult(consult.id)}
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded border border-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
                                title="Purge consultation coordinate"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Sidebar update form panel */}
                <div className="lg:col-span-4">
                  <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="w-4 h-4 text-accent" />
                      <h5 className="font-display text-md font-bold text-white">
                        {isEditingConsult ? "Reschedule Consultation" : "Details Sync Node"}
                      </h5>
                    </div>
                    
                    {isEditingConsult ? (
                      <form onSubmit={handleUpdateConsultationDetails} className="flex flex-col gap-4">
                        <p className="font-sans text-xs text-text-muted leading-relaxed">
                          Modifying synchronizing block parameters for <strong className="text-white">{isEditingConsult.clientName}</strong>. This forces a real-time system message update.
                        </p>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Conference Date</label>
                          <input
                            type="date"
                            required
                            value={consultDate}
                            onChange={(e) => setConsultDate(e.target.value)}
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans text-white"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Sync Time (EST)</label>
                          <input
                            type="time"
                            required
                            value={consultTime}
                            onChange={(e) => setConsultTime(e.target.value)}
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans text-white"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Google Meet Link</label>
                          <input
                            type="text"
                            required
                            value={consultMeet}
                            onChange={(e) => setConsultMeet(e.target.value)}
                            placeholder="https://meet.google.com/abc-defg-hij"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all placeholder:text-white/10 font-sans"
                          />
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button
                            type="submit"
                            className="flex-1 bg-white hover:bg-accent text-black hover:text-white text-[10px] font-mono tracking-widest uppercase py-3 rounded transition-all font-semibold cursor-pointer"
                          >
                            SAVE BLOCKS
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditingConsult(null)}
                            className="bg-transparent hover:bg-white/5 text-text-muted hover:text-white text-[10px] font-mono tracking-widest uppercase px-4 border border-white/10 rounded transition-all cursor-pointer"
                          >
                            CANCEL
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="font-sans text-xs text-text-muted leading-relaxed">
                        Select a consultation from the list using the edit tool icon to modify coordinates, reschedule conference blocks, or provision high-fidelity Google Meet conference codes directly to their viewboards.
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 2: Workspace deliverable streams */}
            {activeTab === "projects" && (
              <motion.div
                key="projects"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-8 flex flex-col gap-4">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-white">Active Klyde Deliverable Streams</h4>
                      <p className="font-sans text-xs text-text-muted">Supabase-backed progress, phases, and milestone trackers.</p>
                    </div>
                    <button
                      onClick={handleStartAddStream}
                      className="font-mono text-[9px] tracking-widest px-3 py-2 bg-accent text-white hover:bg-white hover:text-black rounded transition-all cursor-pointer flex items-center gap-1.5 font-bold"
                    >
                      <PlusIcon className="w-3.5 h-3.5" />
                      CREATE STREAM
                    </button>
                  </div>

                  {deliverableStreams.length === 0 ? (
                    <div className="border border-dashed border-white/10 p-12 text-center rounded">
                      <Briefcase className="w-8 h-8 mx-auto mb-3 text-white/20 animate-pulse" />
                      <p className="font-sans text-xs text-text-muted mb-4">No deliverable streams initialized in database yet.</p>
                      <button
                        onClick={handleStartAddStream}
                        className="font-mono text-[9px] tracking-widest px-4 py-2 bg-white text-black hover:bg-accent hover:text-white rounded transition-all cursor-pointer font-bold"
                      >
                        Create Deliverable Stream
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {deliverableStreams.map((stream) => {
                        const isSelectedForMilestones = selectedStreamForMilestones?.id === stream.id;
                        const isCurrentlyEditing = isEditingStream?.id === stream.id;
                        const clientUser = usersList.find(u => u.uid === stream.client_id);
                        
                        // Phase Color Mapping
                        const getPhaseBadgeColor = (phase: string) => {
                          switch (phase) {
                            case "Briefing": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
                            case "Development": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
                            case "QA": return "bg-orange-500/10 text-orange-400 border-orange-500/20";
                            case "Launch": return "bg-green-500/10 text-green-400 border-green-500/20";
                            default: return "bg-white/5 text-text-muted border-white/10";
                          }
                        };

                        // Status Color Mapping
                        const getStatusBadgeColor = (status: string) => {
                          switch (status) {
                            case "Planning": return "bg-zinc-500/10 text-zinc-400 border-zinc-500/20";
                            case "Active": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                            case "On Hold": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
                            case "Completed": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
                            case "Cancelled": return "bg-red-500/10 text-red-400 border-red-500/20";
                            default: return "bg-white/5 text-text-muted border-white/10";
                          }
                        };

                        // ASCII Progress bar generator
                        const barSize = 15;
                        const filledCount = Math.round((stream.progress_percentage / 100) * barSize);
                        const barStr = "█".repeat(filledCount) + "░".repeat(barSize - filledCount);

                        return (
                          <div 
                            key={stream.id}
                            className={`bg-surface-elevated/40 border p-5 rounded-md flex flex-col gap-4 transition-all ${
                              isSelectedForMilestones 
                                ? "border-accent ring-1 ring-accent bg-accent/5" 
                                : isCurrentlyEditing
                                ? "border-white/20 ring-1 ring-white/10"
                                : "border-white/5 hover:border-white/10"
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <h5 className="font-display text-sm font-bold text-white">{stream.title}</h5>
                                  <span className={`font-mono text-[8px] px-1.5 py-0.5 rounded border ${getStatusBadgeColor(stream.status)}`}>
                                    {stream.status}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                                  <span className="font-mono text-[8px] text-text-muted">
                                    Client: <strong className="text-white font-normal">{clientUser ? clientUser.email : "No client linked"}</strong>
                                  </span>
                                  {stream.project_id && (
                                    <span className="font-mono text-[8px] text-text-muted">
                                      Project ID: <strong className="text-white font-normal">{stream.project_id}</strong>
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 self-start sm:self-auto">
                                <span className={`font-mono text-[8px] px-2 py-0.5 rounded border ${getPhaseBadgeColor(stream.current_phase)} font-semibold uppercase`}>
                                  {stream.current_phase}
                                </span>
                              </div>
                            </div>

                            {stream.description && (
                              <p className="font-sans text-xs text-text-muted leading-relaxed line-clamp-2 bg-black/20 p-2.5 rounded border border-white/5">
                                {stream.description}
                              </p>
                            )}

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/5 p-3 rounded border border-white/5">
                              <div className="flex flex-col gap-1">
                                <span className="font-mono text-[8px] text-text-muted uppercase">STREAM STAGE VELOCITY</span>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-xs text-accent font-semibold tracking-wider">{barStr}</span>
                                  <span className="font-mono text-[10px] text-accent font-bold">{stream.progress_percentage}%</span>
                                </div>
                              </div>
                              
                              <div className="flex flex-col text-right">
                                <span className="font-mono text-[8px] text-text-muted uppercase">Target Delivery</span>
                                <span className="font-sans text-[10.5px] text-white font-semibold">
                                  {stream.target_date || "Continuous Sprints"}
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-t border-white/5 pt-3">
                              <span className="font-mono text-[8.5px] text-text-muted">
                                Start: {stream.start_date || "N/A"} | Target: {stream.target_date || "N/A"}
                              </span>
                              
                              <div className="flex items-center gap-2 self-end sm:self-auto">
                                <button
                                  onClick={() => handleSelectStreamForMilestones(stream)}
                                  className={`font-mono text-[9px] px-3 py-1.5 rounded transition-all cursor-pointer border flex items-center gap-1.5 ${
                                    isSelectedForMilestones 
                                      ? "bg-white text-black border-white font-bold" 
                                      : "border-white/10 hover:border-accent text-white hover:bg-accent/5"
                                  }`}
                                >
                                  <Layers className="w-3 h-3" />
                                  Manage Milestones ({isSelectedForMilestones ? deliverablesForSelectedStream.length : 'View'})
                                </button>
                                <button
                                  onClick={() => handleSelectEditStream(stream)}
                                  className="font-mono text-[9px] px-3 py-1.5 border border-white/10 hover:border-accent text-white hover:bg-accent/5 rounded transition-all cursor-pointer"
                                >
                                  Edit Stream
                                </button>
                                <button
                                  onClick={() => handleDeleteStreamClick(stream.id)}
                                  className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded border border-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4">
                  <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                    
                    {/* CASE 1: Adding or Editing Stream */}
                    {(isAddingStream || isEditingStream) ? (
                      <form onSubmit={handleSaveStream} className="flex flex-col gap-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-3">
                          <div className="flex items-center gap-2">
                            <Sliders className="w-4 h-4 text-accent" />
                            <h5 className="font-display text-sm font-bold text-white">
                              {isEditingStream ? "Edit Deliverable Stream" : "Initialize New Stream"}
                            </h5>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => { setIsAddingStream(false); setIsEditingStream(null); }}
                            className="text-text-muted hover:text-white"
                          >
                            <CloseIcon className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Linked Client Account</label>
                          <select
                            value={streamClientId}
                            onChange={(e) => setStreamClientId(e.target.value)}
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          >
                            <option value="">-- Select Client Profile --</option>
                            {usersList.map(u => (
                              <option key={u.uid} value={u.uid}>{u.email} ({u.role})</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Project ID Relationship</label>
                          <input
                            type="text"
                            value={streamProjectId}
                            onChange={(e) => setStreamProjectId(e.target.value)}
                            placeholder="e.g. custom-pipeline-id"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Stream Name / Title</label>
                          <input
                            type="text"
                            required
                            value={streamTitle}
                            onChange={(e) => setStreamTitle(e.target.value)}
                            placeholder="e.g. Core React V2 Architecture"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Detailed Description</label>
                          <textarea
                            value={streamDesc}
                            onChange={(e) => setStreamDesc(e.target.value)}
                            rows={3}
                            placeholder="Provide summary scope or project coordinates..."
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] text-text-muted uppercase">Status</label>
                            <select
                              value={streamStatus}
                              onChange={(e) => setStreamStatus(e.target.value as StreamStatus)}
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                            >
                              <option value="Planning">Planning</option>
                              <option value="Active">Active</option>
                              <option value="On Hold">On Hold</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] text-text-muted uppercase">Current Phase</label>
                            <select
                              value={streamPhase}
                              onChange={(e) => setStreamPhase(e.target.value as ProjectPhase)}
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                            >
                              <option value="Briefing">Briefing</option>
                              <option value="Development">Development</option>
                              <option value="QA">QA</option>
                              <option value="Launch">Launch</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center font-mono text-[9px] text-text-muted uppercase">
                            <span>Progress Level</span>
                            <span className="text-accent font-bold">{streamProgress}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            step="1"
                            value={streamProgress}
                            onChange={(e) => setStreamProgress(Number(e.target.value))}
                            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-accent"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] text-text-muted uppercase">Start Date</label>
                            <input
                              type="date"
                              value={streamStartDate}
                              onChange={(e) => setStreamStartDate(e.target.value)}
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="font-mono text-[9px] text-text-muted uppercase">Target Date</label>
                            <input
                              type="date"
                              value={streamTargetDate}
                              onChange={(e) => setStreamTargetDate(e.target.value)}
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-white/5">
                          <button
                            type="submit"
                            className="flex-1 bg-white hover:bg-accent text-black hover:text-white text-[10px] font-mono tracking-widest uppercase py-3 rounded transition-all font-semibold cursor-pointer"
                          >
                            {isEditingStream ? "UPDATE STREAM" : "COMMIT STREAM"}
                          </button>
                          <button
                            type="button"
                            onClick={() => { setIsAddingStream(false); setIsEditingStream(null); }}
                            className="bg-transparent hover:bg-white/5 text-text-muted hover:text-white text-[10px] font-mono tracking-widest uppercase px-4 border border-white/10 rounded transition-all cursor-pointer"
                          >
                            CANCEL
                          </button>
                        </div>
                      </form>
                    ) : selectedStreamForMilestones ? (
                      
                      /* CASE 2: Managing Milestones / Deliverables inside Selected Stream */
                      <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-3">
                          <div>
                            <span className="font-mono text-[8px] text-accent uppercase tracking-wider block">STREAM MILESTONES</span>
                            <h5 className="font-display text-sm font-bold text-white max-w-[180px] truncate">
                              {selectedStreamForMilestones.title}
                            </h5>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => setSelectedStreamForMilestones(null)}
                            className="text-text-muted hover:text-white"
                          >
                            <CloseIcon className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Milestone add/edit form */}
                        {(isAddingMilestone || isEditingMilestone) ? (
                          <form onSubmit={handleSaveMilestone} className="bg-white/5 border border-white/5 p-4 rounded flex flex-col gap-3">
                            <h6 className="font-display text-xs font-bold text-accent">
                              {isEditingMilestone ? "Modify Milestone" : "Add New Milestone"}
                            </h6>

                            <div className="flex flex-col gap-1">
                              <label className="font-mono text-[8px] text-text-muted uppercase">Milestone Title</label>
                              <input
                                type="text"
                                required
                                value={milestoneTitle}
                                onChange={(e) => setMilestoneTitle(e.target.value)}
                                placeholder="e.g. Design System V1 Review"
                                className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none font-sans"
                              />
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="font-mono text-[8px] text-text-muted uppercase">Description</label>
                              <textarea
                                value={milestoneDesc}
                                onChange={(e) => setMilestoneDesc(e.target.value)}
                                rows={2}
                                placeholder="e.g. Finalize typography, spacing scale..."
                                className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none font-sans"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div className="flex flex-col gap-1">
                                <label className="font-mono text-[8px] text-text-muted uppercase">Status</label>
                                <select
                                  value={milestoneStatus}
                                  onChange={(e) => setMilestoneStatus(e.target.value as any)}
                                  className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none font-sans"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Active">Active</option>
                                  <option value="Completed">Completed</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </div>

                              <div className="flex flex-col gap-1">
                                <label className="font-mono text-[8px] text-text-muted uppercase">Due Date</label>
                                <input
                                  type="date"
                                  value={milestoneDueDate}
                                  onChange={(e) => setMilestoneDueDate(e.target.value)}
                                  className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none font-sans"
                                />
                              </div>
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="font-mono text-[8px] text-text-muted uppercase">Sort Order</label>
                              <input
                                type="number"
                                value={milestoneSortOrder}
                                onChange={(e) => setMilestoneSortOrder(Number(e.target.value))}
                                className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2 rounded focus:outline-none font-mono"
                              />
                            </div>

                            <div className="flex gap-2 pt-1">
                              <button
                                type="submit"
                                className="flex-1 bg-white hover:bg-accent text-black text-[9px] font-mono uppercase py-2 rounded transition-all cursor-pointer font-bold"
                              >
                                SAVE
                              </button>
                              <button
                                type="button"
                                onClick={() => { setIsAddingMilestone(false); setIsEditingMilestone(null); }}
                                className="bg-transparent hover:bg-white/5 text-text-muted text-[9px] font-mono uppercase px-3 border border-white/10 rounded transition-all cursor-pointer"
                              >
                                CANCEL
                              </button>
                            </div>
                          </form>
                        ) : (
                          <button
                            onClick={handleStartAddMilestone}
                            className="w-full font-mono text-[9px] tracking-widest py-2.5 bg-accent text-white hover:bg-white hover:text-black rounded transition-all cursor-pointer flex items-center justify-center gap-1.5 font-bold"
                          >
                            <PlusIcon className="w-4 h-4" />
                            ADD NEW MILESTONE
                          </button>
                        )}

                        <div className="flex flex-col gap-2 mt-2 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                          {deliverablesForSelectedStream.length === 0 ? (
                            <p className="font-sans text-xs text-text-muted text-center py-4">No milestones or deliverables declared.</p>
                          ) : (
                            deliverablesForSelectedStream.map((m) => {
                              const isCompleted = m.status === "Completed";
                              return (
                                <div key={m.id} className="bg-black/30 border border-white/5 p-3 rounded flex flex-col gap-1.5 hover:border-white/10 transition-all">
                                  <div className="flex justify-between items-start">
                                    <div className="flex items-start gap-2">
                                      {isCompleted ? (
                                        <CheckSquare className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                                      ) : (
                                        <Square className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
                                      )}
                                      <div>
                                        <h6 className={`font-display text-xs font-bold leading-tight ${isCompleted ? 'text-accent line-through' : 'text-white'}`}>
                                          {m.title}
                                        </h6>
                                        {m.description && (
                                          <p className="font-sans text-[11px] text-text-muted mt-0.5 leading-normal">
                                            {m.description}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <span className={`font-mono text-[7px] px-1 py-0.5 rounded border uppercase shrink-0 ${
                                      m.status === "Completed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                                      m.status === "Active" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                                      "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                                    }`}>
                                      {m.status}
                                    </span>
                                  </div>

                                  <div className="flex justify-between items-center border-t border-white/5 pt-1.5 text-[9px] font-mono text-text-muted">
                                    <span>Due: <strong className="text-white font-normal">{m.due_date || "Continuous"}</strong></span>
                                    <div className="flex items-center gap-1.5">
                                      <button 
                                        type="button"
                                        onClick={() => handleSelectEditMilestone(m)}
                                        className="text-white hover:text-accent font-semibold px-1 cursor-pointer"
                                      >
                                        Edit
                                      </button>
                                      <span className="text-white/10">|</span>
                                      <button 
                                        type="button"
                                        onClick={() => handleDeleteMilestoneClick(m.id)}
                                        className="text-red-400 hover:text-red-300 px-1 cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ) : (
                      
                      /* DEFAULT STATE */
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <Sliders className="w-4 h-4 text-accent" />
                          <h5 className="font-display text-md font-bold text-white">Stream Control Node</h5>
                        </div>
                        <p className="font-sans text-xs text-text-muted leading-relaxed">
                          Initialize high-fidelity progress bars, tie them directly to a client's verified Supabase profile, track core development timelines, and orchestrate detailed milestone sequences that sync in absolute real-time to active user dashboards.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: Services database registry */}
            {activeTab === "services" && (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-8 flex flex-col gap-6">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-accent" />
                      <h4 className="font-display text-base font-bold text-white">Services Capability Registries</h4>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleResetServicesAll}
                        className="font-mono text-[9px] text-text-muted hover:text-white px-3 py-1.5 border border-white/10 hover:border-white/20 rounded transition-all"
                        title="Reset to initial defaults"
                      >
                        Reset Defaults
                      </button>
                      <button
                        onClick={handleStartAddService}
                        className="font-mono text-[9px] tracking-widest bg-white hover:bg-accent text-black hover:text-white px-4 py-2 rounded-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        ADD SERVICE
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4">
                    {services.map((srv) => (
                      <div 
                        key={srv.id}
                        className="bg-surface-elevated/40 border border-white/5 p-5 rounded-md flex flex-col justify-between gap-3 hover:border-white/10 transition-all"
                      >
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                          <div>
                            <h5 className="font-display text-sm font-bold text-white">{srv.title}</h5>
                            <span className="font-mono text-[8.5px] text-text-muted block mt-0.5">ID: {srv.id}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => handleSelectEditService(srv)}
                              className="p-1.5 text-text-muted hover:text-white hover:bg-white/5 rounded border border-white/5"
                            >
                              <Edit3 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteServiceItem(srv.id)}
                              className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded border border-red-500/10"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <p className="font-sans text-xs text-text-muted leading-relaxed">{srv.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4 mt-2 font-sans text-xs text-text-muted bg-black/20 p-3 rounded border border-white/5">
                          <div>
                            <span className="font-mono text-[8px] text-accent font-bold uppercase block mb-1">Details Summary</span>
                            <ul className="list-disc pl-3.5 space-y-0.5 text-[11px]">
                              {srv.details.slice(0, 2).map((d, i) => <li key={i}>{d}</li>)}
                            </ul>
                          </div>
                          <div>
                            <span className="font-mono text-[8px] text-accent font-bold uppercase block mb-1">Capabilities</span>
                            <div className="flex flex-wrap gap-1">
                              {srv.capabilities.map((c, i) => <span key={i} className="bg-white/5 text-text-primary px-1.5 py-0.5 rounded-sm text-[9px]">{c}</span>)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                    <div className="flex items-center gap-2 mb-4">
                      <Settings className="w-4 h-4 text-accent" />
                      <h5 className="font-display text-md font-bold text-white">
                        {isAddingService ? "Register Service" : isEditingService ? "Modify Service" : "Capability Editor"}
                      </h5>
                    </div>

                    {isAddingService || isEditingService ? (
                      <form onSubmit={handleSaveService} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Collection key ID</label>
                          <input
                            type="text"
                            required
                            disabled={!!isEditingService}
                            value={srvId}
                            onChange={(e) => setSrvId(e.target.value)}
                            placeholder="e.g. mobile-applications"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all disabled:opacity-50"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Service Title</label>
                          <input
                            type="text"
                            required
                            value={srvTitle}
                            onChange={(e) => setSrvTitle(e.target.value)}
                            placeholder="e.g. Mobile Applications"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Short Description</label>
                          <textarea
                            required
                            rows={3}
                            value={srvDesc}
                            onChange={(e) => setSrvDesc(e.target.value)}
                            placeholder="Elevated mobile experiences engineered for responsive scalability..."
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all resize-none font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Details (Line separated bullets)</label>
                          <textarea
                            rows={3}
                            value={srvDetails}
                            onChange={(e) => setSrvDetails(e.target.value)}
                            placeholder="Built with Swift / Kotlin native frameworks&#10;Highly-optimized state storage"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all resize-none font-mono text-[11px]"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Capabilities (Line separated)</label>
                          <textarea
                            rows={3}
                            value={srvCaps}
                            onChange={(e) => setSrvCaps(e.target.value)}
                            placeholder="iOS Swift Apps&#10;Android Jetpack Compose"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all resize-none font-mono text-[11px]"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Technology Stack (Comma separated)</label>
                          <input
                            type="text"
                            value={srvTech}
                            onChange={(e) => setSrvTech(e.target.value)}
                            placeholder="SwiftUI, Kotlin, Flutter, Firebase"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button
                            type="submit"
                            className="flex-1 bg-white hover:bg-accent text-black hover:text-white text-[10px] font-mono tracking-widest uppercase py-3 rounded transition-all font-semibold cursor-pointer"
                          >
                            SAVE CAPABILITY
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingService(false);
                              setIsEditingService(null);
                            }}
                            className="bg-transparent hover:bg-white/5 text-text-muted hover:text-white text-[10px] font-mono tracking-widest uppercase px-4 border border-white/10 rounded transition-all cursor-pointer"
                          >
                            CANCEL
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="font-sans text-xs text-text-muted leading-relaxed">
                        To add a brand new service or edit existing ones displayed inside our portfolios and databases, trigger the respective command buttons. Ensure clean collection keys like "e-commerce-platforms" for identifier routing.
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: Portfolio Projects */}
            {activeTab === "public_projects" && (
              <motion.div
                key="public_projects"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-8 flex flex-col gap-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-display text-base font-bold text-white">Public Showcase Portfolio (Landing Page)</h4>
                    <button
                      onClick={handleStartAddPubProj}
                      className="font-mono text-[9px] tracking-widest bg-white hover:bg-accent text-black hover:text-white px-4 py-2 rounded-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      ADD SHOWCASE BUILD
                    </button>
                  </div>

                  <div className="flex flex-col gap-4">
                    {publicProjects.map((proj, idx) => (
                      <div 
                        key={proj.id}
                        className="bg-surface-elevated/40 border border-white/5 p-5 rounded-md flex flex-col sm:flex-row gap-5 hover:border-white/10 transition-all"
                      >
                        <img 
                          src={proj.imageUrl} 
                          alt={proj.title}
                          loading="lazy"
                          decoding="async"
                          width={320}
                          height={180}
                          className="w-full sm:w-32 aspect-video object-cover rounded border border-white/5 flex-shrink-0" 
                        />
                        <div className="flex-1 flex flex-col justify-between">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="flex items-center gap-2">
                                <h5 className="font-display text-sm font-bold text-white">{proj.title}</h5>
                                <span className="font-mono text-[8px] px-1.5 py-0.5 bg-white/5 border border-white/10 text-accent font-semibold tracking-wide uppercase">BUILD 0{idx + 1}</span>
                              </div>
                              <span className="font-mono text-[8.5px] text-text-muted mt-0.5 block">ID: {proj.id} | Category: {proj.category}</span>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => handleSelectEditPubProj(proj)}
                                className="p-1.5 text-text-muted hover:text-white hover:bg-white/5 rounded border border-white/5"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeletePubProjItem(proj.id)}
                                className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded border border-red-500/10"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <p className="font-sans text-xs text-text-muted line-clamp-2 my-2 leading-relaxed">{proj.description}</p>
                          
                          <div className="flex flex-wrap gap-1 font-mono text-[8px] text-text-muted">
                            {proj.technologies.map((t, i) => <span key={i} className="bg-white/5 border border-white/5 px-2 py-0.5 rounded-sm">{t}</span>)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                    <div className="flex items-center gap-2 mb-4">
                      <Sliders className="w-4 h-4 text-accent" />
                      <h5 className="font-display text-md font-bold text-white">
                        {isAddingPubProj ? "Register Showcase Build" : isEditingPubProj ? "Modify Showcase Build" : "Portfolio Editor"}
                      </h5>
                    </div>

                    {isAddingPubProj || isEditingPubProj ? (
                      <form onSubmit={handleSavePubProj} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Project slug ID</label>
                          <input
                            type="text"
                            required
                            disabled={!!isEditingPubProj}
                            value={pubProjId}
                            onChange={(e) => setPubProjId(e.target.value)}
                            placeholder="e.g. apex-analytics"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all disabled:opacity-50"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Project Title</label>
                          <input
                            type="text"
                            required
                            value={pubProjTitle}
                            onChange={(e) => setPubProjTitle(e.target.value)}
                            placeholder="e.g. Apex Analytics Platform"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Industry Category</label>
                          <input
                            type="text"
                            required
                            value={pubProjCategory}
                            onChange={(e) => setPubProjCategory(e.target.value)}
                            placeholder="e.g. FinTech / SaaS"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Build Description</label>
                          <textarea
                            required
                            rows={3}
                            value={pubProjDesc}
                            onChange={(e) => setPubProjDesc(e.target.value)}
                            placeholder="A dynamic platform engineered to solve..."
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all resize-none font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Technologies (Comma separated)</label>
                          <input
                            type="text"
                            required
                            value={pubProjTech}
                            onChange={(e) => setPubProjTech(e.target.value)}
                            placeholder="React, TypeScript, Go, PostgreSQL, Docker"
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-mono text-[9px] text-text-muted uppercase">Visual Showcase Image URL</label>
                          <input
                            type="text"
                            value={pubProjImageUrl}
                            onChange={(e) => setPubProjImageUrl(e.target.value)}
                            placeholder="https://images.unsplash.com/..."
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-2.5 rounded focus:outline-none transition-all font-sans"
                          />
                        </div>

                        <div className="flex gap-2 pt-2">
                          <button
                            type="submit"
                            className="flex-1 bg-white hover:bg-accent text-black hover:text-white text-[10px] font-mono tracking-widest uppercase py-3 rounded transition-all font-semibold cursor-pointer"
                          >
                            SAVE SHOWCASE
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingPubProj(false);
                              setIsEditingPubProj(null);
                            }}
                            className="bg-transparent hover:bg-white/5 text-text-muted hover:text-white text-[10px] font-mono tracking-widest uppercase px-4 border border-white/10 rounded transition-all cursor-pointer"
                          >
                            CANCEL
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="font-sans text-xs text-text-muted leading-relaxed">
                        Add high-performance portfolios directly to the Selected Work stream on the landing page of our agency website. These pull live from our cloud storage coordinate nodes.
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 5: Insights dynamic blogs publications */}
            {activeTab === "blogs" && (
              <motion.div
                key="blogs"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                {isAddingBlog || isEditingBlog ? (
                  /* FULL WIDTH WRITING EXPERIENCE */
                  <div className="lg:col-span-12">
                    <div className="bg-[#111111]/80 border border-white/10 p-6 md:p-8 rounded-md">
                      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-5 h-5 text-accent" />
                          <h5 className="font-display text-lg font-bold text-white">
                            {isAddingBlog ? "Write Insight Publication" : "Modify Insight"}
                          </h5>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingBlog(false);
                            setIsEditingBlog(null);
                          }}
                          className="text-text-muted hover:text-white font-mono text-[10px] tracking-widest uppercase border border-white/10 hover:bg-white/5 px-4 py-2 rounded transition-all cursor-pointer"
                        >
                          Go Back to List
                        </button>
                      </div>

                      <form onSubmit={handleSaveBlog} className="flex flex-col gap-6">
                        {/* Two column layout for parameters */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="flex flex-col gap-1.5">
                            <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Article slug ID (Key)</label>
                            <input
                              type="text"
                              required
                              disabled={!!isEditingBlog}
                              value={blogId}
                              onChange={(e) => setBlogId(e.target.value)}
                              placeholder="e.g. system-architecture-guidelines"
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all disabled:opacity-50 font-sans"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5 md:col-span-2">
                            <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Article Title</label>
                            <input
                              type="text"
                              required
                              value={blogTitle}
                              onChange={(e) => setBlogTitle(e.target.value)}
                              placeholder="e.g. Modern Architecture Guidelines"
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all font-sans"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                          <div className="flex flex-col gap-1.5">
                            <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Publisher Author</label>
                            <select
                              value={blogAuthor}
                              onChange={(e) => setBlogAuthor(e.target.value)}
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all font-sans text-white cursor-pointer"
                            >
                              <option value="Muhammad Saim">Muhammad Saim</option>
                              <option value="Faiz Rasool">Faiz Rasool</option>
                              <option value="Saim & Faiz Rasool">Saim &amp; Faiz Rasool</option>
                            </select>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Topic Category</label>
                            <input
                              type="text"
                              required
                              value={blogCategory}
                              onChange={(e) => setBlogCategory(e.target.value)}
                              placeholder="e.g. Systems Engineering"
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all font-sans"
                            />
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Read Duration Estimate</label>
                            <input
                              type="text"
                              value={blogReadTime}
                              onChange={(e) => setBlogReadTime(e.target.value)}
                              placeholder="e.g. 5 min read"
                              className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all font-sans"
                            />
                          </div>

                           <div className="flex flex-col gap-1.5">
                            <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Header Image URL</label>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={blogImageUrl}
                                onChange={(e) => setBlogImageUrl(e.target.value)}
                                placeholder="https://images.unsplash.com/..."
                                className="flex-1 bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all font-sans"
                              />
                              <label className="bg-white/5 hover:bg-white/10 text-white font-mono text-[10px] tracking-widest uppercase px-4 rounded border border-white/10 flex items-center justify-center cursor-pointer select-none transition-all">
                                {isUploadingCover ? "UPLOADING..." : "UPLOAD"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={handleCoverUpload}
                                  disabled={isUploadingCover}
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Short Excerpt (Sleek Summary)</label>
                          <textarea
                            required
                            rows={2}
                            value={blogExcerpt}
                            onChange={(e) => setBlogExcerpt(e.target.value)}
                            placeholder="An editorial breakdown of software pipeline execution..."
                            className="w-full bg-[#161616] border border-white/5 focus:border-accent text-xs text-white p-3 rounded focus:outline-none transition-all resize-none font-sans"
                          />
                        </div>

                        {/* WORD-STYLE WRITING CANVAS CONTAINER */}
                        <div className="flex flex-col gap-2">
                          <label className="font-mono text-[9px] text-text-muted uppercase tracking-wider">Article Document Content (Word Editor)</label>
                          <RichTextEditor
                            value={blogContent}
                            onChange={(newValue) => setBlogContent(newValue)}
                          />
                        </div>

                        <div className="flex gap-4 pt-4 border-t border-white/10 mt-2">
                          <button
                            type="submit"
                            className="bg-accent hover:bg-accent-hover text-white text-xs font-mono tracking-widest uppercase py-3.5 px-8 rounded font-semibold transition-all cursor-pointer active:scale-95"
                          >
                            SAVE &amp; PUBLISH ARTICLE
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingBlog(false);
                              setIsEditingBlog(null);
                            }}
                            className="bg-transparent hover:bg-white/5 text-text-muted hover:text-white text-xs font-mono tracking-widest uppercase px-6 border border-white/10 rounded transition-all cursor-pointer"
                          >
                            CANCEL
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                ) : (
                  /* STANDARD DUAL LIST VIEW */
                  <>
                    <div className="lg:col-span-8 flex flex-col gap-4">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-display text-base font-bold text-white">Dynamic Insights Publication (Blogs)</h4>
                        <button
                          onClick={handleStartAddBlog}
                          className="font-mono text-[9px] tracking-widest bg-white hover:bg-accent text-black hover:text-white px-4 py-2 rounded-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <PlusCircle className="w-3.5 h-3.5" />
                          WRITE PUBLICATION
                        </button>
                      </div>

                      <div className="flex flex-col gap-4">
                        {blogs.map((blog) => (
                          <div 
                            key={blog.id}
                            className="bg-surface-elevated/40 border border-white/5 p-5 rounded-md flex flex-col sm:flex-row gap-5 hover:border-white/10 transition-all"
                          >
                            <img 
                              src={blog.imageUrl} 
                              alt={blog.title}
                              loading="lazy"
                              decoding="async"
                              width={320}
                              height={180}
                              className="w-full sm:w-32 aspect-video object-cover rounded border border-white/5 flex-shrink-0" 
                            />
                            <div className="flex-1 flex flex-col justify-between">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h5 className="font-display text-sm font-bold text-white">{blog.title}</h5>
                                    <span className="font-mono text-[8px] px-1.5 py-0.5 bg-white/5 border border-white/10 text-accent font-semibold uppercase">{blog.category}</span>
                                  </div>
                                  <span className="font-mono text-[8.5px] text-text-muted mt-0.5 block">Slug: {blog.slug} | Author: {blog.author} | {blog.readTime || "5 min read"}</span>
                                </div>
                                <div className="flex gap-1.5">
                                  <button
                                    onClick={() => handleSelectEditBlog(blog)}
                                    className="p-1.5 text-text-muted hover:text-white hover:bg-white/5 rounded border border-white/5 cursor-pointer"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteBlogItem(blog.id)}
                                    className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded border border-red-500/10 cursor-pointer"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              <p className="font-sans text-xs text-text-muted line-clamp-2 my-2 leading-relaxed">{blog.excerpt}</p>
                              
                              <div className="font-mono text-[8.5px] text-text-muted">
                                Published coordinates: <strong className="text-white font-normal">{new Date(blog.publishedAt).toLocaleDateString()}</strong>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-4">
                      <div className="bg-[#111111]/80 border border-white/10 p-6 rounded-md">
                        <div className="flex items-center gap-2 mb-4">
                          <BookOpen className="w-4 h-4 text-accent" />
                          <h5 className="font-display text-md font-bold text-white">Insight Publisher</h5>
                        </div>
                        <p className="font-sans text-xs text-text-muted leading-relaxed">
                          Publish strategic technical guides regarding system performance, brand authority, or product engineering. Content supports complete native Markdown layout blocks or full-fledged Microsoft Word-style rich document nodes.
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>

      {confirmModal && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/10 max-w-md w-full p-6 rounded shadow-2xl flex flex-col gap-4">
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
