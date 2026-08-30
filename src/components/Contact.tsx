import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { createPortal } from "react-dom";
import { Send, CheckCircle2, AlertCircle, Loader2, Lock, UserCheck, LogIn, UserPlus, ArrowRight } from "lucide-react";
import ScrollReveal from "./ScrollReveal";
import { supabase } from "../lib/supabaseClient";
import { createContactSubmission } from "../lib/db";
import AuthPage from "./AuthPage";
import ClientPortal from "./ClientPortal";

type ProjectType = "Website Development" | "Software Development" | "Web Applications" | "UI/UX Design" | "Custom Digital Solutions" | "Other";

interface FormState {
  name: string;
  email: string;
  company: string;
  projectType: ProjectType;
  message: string;
}

const INITIAL_FORM_STATE: FormState = {
  name: "",
  email: "",
  company: "",
  projectType: "Website Development",
  message: ""
};

export default function Contact() {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitError, setSubmitError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdThreadId, setCreatedThreadId] = useState<string>("");

  // Authentication State
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false);

  // Autofill user profile details from database or session
  const autofillUserFields = async (userObj: any) => {
    if (!userObj) return;
    try {
      const uid = userObj.uid || userObj.id;
      const email = userObj.email || "";

      // Fetch user profile doc from 'users' table in Supabase
      const { data: profile } = await supabase
        .from("users")
        .select("*")
        .eq("uid", uid)
        .maybeSingle();

      setForm((prev) => ({
        ...prev,
        name: prev.name || profile?.displayName || userObj.displayName || (email ? email.split("@")[0] : ""),
        email: prev.email || profile?.email || email || "",
        company: prev.company || profile?.companyName || ""
      }));
    } catch (err) {
      console.warn("Could not fetch user profile for autofill:", err);
    }
  };

  // Check auth session on mount & subscribe to changes
  useEffect(() => {
    const initAuth = async () => {
      try {
        const localSession = localStorage.getItem("klyde_custom_session");
        if (localSession) {
          const parsed = JSON.parse(localSession);
          setCurrentUser(parsed);
          autofillUserFields(parsed);
          setAuthLoading(false);
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const u = { ...session.user, uid: session.user.id };
          setCurrentUser(u);
          autofillUserFields(u);
        } else {
          setCurrentUser(null);
        }
      } catch (err) {
        console.error("Error checking auth state in Contact:", err);
      } finally {
        setAuthLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!localStorage.getItem("klyde_custom_session")) {
        if (session?.user) {
          const u = { ...session.user, uid: session.user.id };
          setCurrentUser(u);
          autofillUserFields(u);
        } else {
          setCurrentUser(null);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Validate form entries
  const validateForm = (): boolean => {
    const tempErrors: Partial<FormState> = {};
    let isValid = true;

    if (!form.name.trim()) {
      tempErrors.name = "Your name is required";
      isValid = false;
    }

    if (!form.email.trim()) {
      tempErrors.email = "Your email address is required";
      isValid = false;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email)) {
        tempErrors.email = "Please supply a valid email address";
        isValid = false;
      }
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      tempErrors.message = "Please include project details of at least 10 characters";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormState]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitError) setSubmitError("");
  };

  const selectProjectType = (type: ProjectType) => {
    setForm((prev) => ({ ...prev, projectType: type }));
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    // 1. Require client authentication
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    // 2. Validate form inputs
    if (!validateForm()) return;

    // 3. Lock submission state (prevents double submissions)
    setIsSubmitting(true);

    const uid = currentUser.uid || currentUser.id;
    const result = await createContactSubmission(
      uid,
      form.name,
      form.email,
      form.company,
      form.projectType,
      form.message
    );

    setIsSubmitting(false);

    if (result.success) {
      setIsSuccess(true);
      setCreatedThreadId(result.threadId);
      setForm(INITIAL_FORM_STATE);
      // Refill name/email/company from profile for future inquiries
      autofillUserFields(currentUser);
    } else {
      setSubmitError(result.error || "Failed to log project specifications into database.");
    }
  };

  return (
    <section id="contact" className="py-24 md:py-32 relative bg-surface border-b border-white/5">
      
      {/* Background soft lighting overlays */}
      <div className="absolute right-0 bottom-1/4 w-[350px] h-[350px] rounded-full radial-glow opacity-20 pointer-events-none" />
      <div className="absolute left-10 top-1/4 w-[400px] h-[400px] rounded-full radial-glow opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20">
          
          {/* Left Column - Contact Meta Copy */}
          <ScrollReveal variant="fade-right" className="lg:col-span-5 flex flex-col justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-12 h-[1px] bg-accent"></span>
                <span className="font-mono text-[10px] tracking-[0.25em] text-accent uppercase">
                  START A PROJECT
                </span>
              </div>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-text-primary mb-6 leading-tight">
                Have something<br />
                <span className="text-white/20 italic font-light">
                  worth building?
                </span>
              </h1>
              <p className="font-sans text-base md:text-lg text-text-muted leading-relaxed max-w-md">
                We bridge high-end engineering with visual luxury. Contact us with your project coordinates and our founders will respond within 24 hours.
              </p>
            </div>

            {/* Direct co-founder contacts */}
            <div className="mt-12 lg:mt-24 flex flex-col gap-5 border-t border-white/10 pt-8">
              <span className="font-mono text-[9px] tracking-widest text-text-muted uppercase">
                DIRECT CHANNELS
              </span>
              <div className="flex flex-col gap-2.5">
                <a
                  href="mailto:hello@klyde.co"
                  className="font-mono text-xs text-text-primary hover:text-accent transition-colors w-max"
                >
                  General Coordinates: hello@klyde.co
                </a>
                <a
                  href="mailto:saim@klyde.co"
                  className="font-mono text-xs text-text-muted hover:text-text-primary transition-colors w-max"
                >
                  Technical Lead (Saim): saim@klyde.co
                </a>
                <a
                  href="mailto:faizrasool@klyde.co"
                  className="font-mono text-xs text-text-muted hover:text-text-primary transition-colors w-max"
                >
                  Design Lead (Faiz Rasool): faizrasool@klyde.co
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column - Submission Form or Success View */}
          <ScrollReveal variant="fade-left" className="lg:col-span-7 bg-surface-elevated/40 border border-white/5 p-6 md:p-10 rounded-md relative overflow-hidden">
            
            {/* Subtle design details */}
            <div className="absolute top-0 right-0 w-32 h-32 radial-glow opacity-10 pointer-events-none" />

            {!isSuccess ? (
              <form onSubmit={handleFormSubmit} className="flex flex-col gap-8 relative z-10">
                
                {/* Form header message */}
                <div className="flex flex-col gap-2 border-b border-white/5 pb-4">
                  <span className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
                    PROJECT SPECIFICATIONS INQUIRY
                  </span>

                  {/* Authentication Badge or Callout */}
                  {authLoading ? (
                    <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-accent" />
                      <span>Checking client workspace authorization...</span>
                    </div>
                  ) : currentUser ? (
                    <div className="flex items-center justify-between text-xs font-mono bg-white/5 px-3 py-2 rounded border border-white/10 mt-1">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <UserCheck className="w-3.5 h-3.5 shrink-0" />
                        <span className="tracking-wider uppercase text-[10px]">
                          Authenticated: {currentUser.email}
                        </span>
                      </div>
                      <span className="text-[9px] text-text-muted uppercase tracking-widest">Client Verified</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 p-4 bg-accent/5 border border-accent/20 rounded mt-1">
                      <div className="flex items-center gap-2 text-accent">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[10px] tracking-widest uppercase font-semibold">
                          Client Authentication Required
                        </span>
                      </div>
                      <p className="font-sans text-xs text-text-muted leading-relaxed">
                        To initiate a threaded project conversation with Saim & Faiz Rasool in Supabase, please sign in or register your client account.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsAuthModalOpen(true)}
                          className="font-mono text-[10px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white px-4 py-2 rounded flex items-center gap-1.5 transition-all duration-300 font-medium active:scale-95 cursor-pointer"
                        >
                          <LogIn className="w-3 h-3" />
                          Sign In / Register Account
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Project Selector Horizontal Tabs */}
                <div className="flex flex-col gap-2.5">
                  <label className="font-mono text-[10px] tracking-widest text-text-muted uppercase">
                    Project Type Coordinates
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        "Website Development",
                        "Software Development",
                        "Web Applications",
                        "UI/UX Design",
                        "Custom Digital Solutions"
                      ] as ProjectType[]
                    ).map((type) => {
                      const isSelected = form.projectType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => selectProjectType(type)}
                          className={`font-mono text-[10px] tracking-wider uppercase px-3 py-2 rounded-sm border transition-all duration-300 ${
                            isSelected
                              ? "bg-accent border-accent text-white font-medium"
                              : "bg-transparent border-white/10 text-text-muted hover:border-white/20 hover:text-text-primary"
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name - Floating Label style */}
                <div className="relative z-0 w-full group">
                  <input
                    type="text"
                    name="name"
                    id="name"
                    value={form.name}
                    onChange={handleInputChange}
                    className="block py-3 px-0 w-full text-sm text-text-primary bg-transparent border-0 border-b border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-accent peer placeholder-transparent"
                    placeholder=" "
                  />
                  <label
                    htmlFor="name"
                    className="peer-focus:font-mono absolute text-xs md:text-sm text-text-muted duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-accent peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 uppercase tracking-widest font-mono text-[9px]"
                  >
                    Your Name *
                  </label>
                  {errors.name && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 font-mono">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.name}</span>
                    </div>
                  )}
                </div>

                {/* Email - Floating Label style */}
                <div className="relative z-0 w-full group">
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={form.email}
                    onChange={handleInputChange}
                    className="block py-3 px-0 w-full text-sm text-text-primary bg-transparent border-0 border-b border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-accent peer placeholder-transparent"
                    placeholder=" "
                  />
                  <label
                    htmlFor="email"
                    className="peer-focus:font-mono absolute text-xs md:text-sm text-text-muted duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-accent peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 uppercase tracking-widest font-mono text-[9px]"
                  >
                    Email Address *
                  </label>
                  {errors.email && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 font-mono">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.email}</span>
                    </div>
                  )}
                </div>

                {/* Company Name (Optional) - Floating Label style */}
                <div className="relative z-0 w-full group">
                  <input
                    type="text"
                    name="company"
                    id="company"
                    value={form.company}
                    onChange={handleInputChange}
                    className="block py-3 px-0 w-full text-sm text-text-primary bg-transparent border-0 border-b border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-accent peer placeholder-transparent"
                    placeholder=" "
                  />
                  <label
                    htmlFor="company"
                    className="peer-focus:font-mono absolute text-xs md:text-sm text-text-muted duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-accent peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 uppercase tracking-widest font-mono text-[9px]"
                  >
                    Company Name (Optional)
                  </label>
                </div>

                {/* Message - Floating Label style */}
                <div className="relative z-0 w-full group">
                  <textarea
                    name="message"
                    id="message"
                    rows={4}
                    value={form.message}
                    onChange={handleInputChange}
                    className="block py-3 px-0 w-full text-sm text-text-primary bg-transparent border-0 border-b border-white/20 appearance-none focus:outline-none focus:ring-0 focus:border-accent peer placeholder-transparent resize-none"
                    placeholder=" "
                  />
                  <label
                    htmlFor="message"
                    className="peer-focus:font-mono absolute text-xs md:text-sm text-text-muted duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-accent peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6 uppercase tracking-widest font-mono text-[9px]"
                  >
                    Project Coordinates Details *
                  </label>
                  {errors.message && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-500 font-mono">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.message}</span>
                    </div>
                  )}
                </div>

                {/* Database or System Error Box */}
                {submitError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded flex items-center gap-2 text-xs text-red-400 font-mono">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Interactive Submit Trigger */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="font-mono text-[11px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white disabled:bg-white/40 disabled:cursor-not-allowed w-max px-8 py-4 rounded-full flex items-center justify-center gap-2.5 transition-all duration-300 border border-white/5 active:scale-95 cursor-pointer mt-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      Securing transmission...
                    </>
                  ) : (
                    <>
                      {currentUser ? "Transmit Coordinates" : "Sign In & Transmit"}
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>

              </form>
            ) : (
              // Success Screen with Portal Access
              <div className="flex flex-col items-center justify-center text-center py-12 relative z-10">
                <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 flex items-center justify-center mb-6 animate-bounce">
                  <CheckCircle2 className="w-8 h-8 text-accent" />
                </div>
                
                <span className="font-mono text-[10px] tracking-widest text-accent uppercase block mb-2">
                  TRANSMISSION SECURED
                </span>
                <h3 className="font-display text-2xl md:text-3xl font-extrabold text-text-primary tracking-tight mb-4">
                  Coordinates Received
                </h3>
                
                <p className="font-sans text-sm text-text-muted leading-relaxed max-w-sm mb-6">
                  Your project specifications have been logged as a threaded conversation in Supabase. Muhammad Saim or Faiz Rasool will review and respond within 24 hours.
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPortalOpen(true)}
                    className="font-mono text-[11px] tracking-widest uppercase text-black bg-white hover:bg-accent hover:text-white px-6 py-3.5 rounded-full transition-all duration-300 font-medium active:scale-95 cursor-pointer flex items-center gap-2"
                  >
                    View Conversation in Client Portal
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsSuccess(false);
                      setCreatedThreadId("");
                    }}
                    className="font-mono text-[10px] tracking-widest uppercase text-text-muted border border-white/10 hover:border-accent hover:text-accent px-6 py-3.5 rounded-full transition-all duration-300 active:scale-95 cursor-pointer"
                  >
                    Transmit Another Inquiry
                  </button>
                </div>
              </div>
            )}

          </ScrollReveal>
        </div>
      </div>

      {/* Portaled Auth Modal */}
      {isAuthModalOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-[#0A0A0C]/95 backdrop-blur-md z-[9999] overflow-y-auto flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-[#121216] border border-white/10 rounded-lg p-6 relative">
            <AuthPage
              onSuccess={(customUser) => {
                setIsAuthModalOpen(false);
                if (customUser) {
                  setCurrentUser(customUser);
                  autofillUserFields(customUser);
                }
              }}
              onClose={() => setIsAuthModalOpen(false)}
            />
          </div>
        </div>,
        document.body
      )}

      {/* Portaled Client Portal */}
      {isPortalOpen && typeof document !== "undefined" && createPortal(
        <ClientPortal onClose={() => setIsPortalOpen(false)} />,
        document.body
      )}

    </section>
  );
}

