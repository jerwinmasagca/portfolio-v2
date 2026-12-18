"use client";

import Image from "next/image";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Project, ProfileSettings, Experience, Education, Certification, Skill, supabase } from "@/lib/supabase";
import {
  readCache, writeCache, isCacheFresh, dataChanged, CACHE_KEYS,
} from "@/lib/cache";
import ProjectCard from "@/components/ProjectCard";
import ScrollReveal from "@/components/ScrollReveal";
import ManilaTime from "@/components/ManilaTime";
import LazySplineIframe from "@/components/LazySplineIframe";
import {
  Mail, Calendar, MapPin, Phone, Award, BookOpen, Briefcase,
  ChevronRight, ChevronDown, ChevronLeft, FileText, ExternalLink,
  Clock, Send, Code, ShieldCheck, HeartPulse
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/BrandIcons";

// Fallback data seeded with user projects, experience, and skills
const FALLBACK_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Dawnasyon: A Smart Relief Distribution System",
    description: "Architected and developed a community relief system alone. Features SQLite persistence, Face ID Biometrics, Email 2FA, QR Verification, and Gemini AI chatbot.",
    image_url: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800",
    project_url: "#",
    github_url: "https://github.com",
    tags: ["React", "Node.js", "SQLite", "PHP", "Tailwind CSS", "Gemini API"],
  },
  {
    id: "2",
    title: "Kyusi Esports Community System",
    description: "Developed the responsive frontend portal for the school organization using HTML, CSS, JavaScript, and Bootstrap. Built pages for blogs, announcements, and events.",
    image_url: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800",
    project_url: "#",
    github_url: "https://github.com",
    tags: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "Git"],
  },
  {
    id: "3",
    title: "Supabase Admin Dashboard Integration",
    description: "A secure, modern, real-time database management interface featuring schema visualizations, activity logs, and instant CRUD operations.",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800",
    project_url: "#",
    github_url: "https://github.com",
    tags: ["React", "Next.js", "Supabase", "Tailwind CSS"],
  },
];

const FALLBACK_EXPERIENCES: Experience[] = [
  {
    id: "1",
    role: "Full-Stack Developer Intern",
    company: "MGEN (Meralco PowerGen)",
    duration: "Sept 2025 - Feb 2026",
    description: [
      "Contributed to the MGEN Central Hub system, completing 160+ development tickets.",
      "Independently implemented Microsoft Single Sign-On (SSO) using Azure AD (Entra ID).",
      "Led database migration to Supabase, optimizing stable query performance.",
      "Designed and developed Role-Based Access Control (RBAC) permissions."
    ]
  }
];

const FALLBACK_EDUCATION: Education[] = [
  { id: "1", school: "Quezon City University", degree: "Bachelor of Science in IT (BSIT)", year: "Tertiary" },
  { id: "2", school: "International Christian College", degree: "Senior High School", year: "Graduated 2022" },
  { id: "3", school: "Doña Rosario High School", degree: "High School", year: "Graduated 2020" }
];

const FALLBACK_SKILLS: Skill[] = [
  { name: "Node.js", category: "Backend" },
  { name: "PHP", category: "Backend" },
  { name: "CodeIgniter", category: "Backend" },
  { name: "TypeScript", category: "Backend" },
  { name: "React", category: "Frontend" },
  { name: "Bootstrap", category: "Frontend" },
  { name: "JavaScript", category: "Frontend" },
  { name: "MySQL", category: "Database" },
  { name: "PostgreSQL", category: "Database" },
  { name: "SQLite", category: "Database" },
  { name: "Supabase", category: "Database" },
  { name: "Git/GitHub", category: "Tools" },
  { name: "SSO (Entra ID)", category: "General" },
  { name: "RBAC Controls", category: "General" },
];

export default function Home() {
  const [isWatercolor, setIsWatercolor] = useState(false);
  const [projects, setProjects] = useState<Project[]>(FALLBACK_PROJECTS);
  const [loading, setLoading] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [experiences, setExperiences] = useState<Experience[]>(FALLBACK_EXPERIENCES);
  const [educationList, setEducationList] = useState<Education[]>(FALLBACK_EDUCATION);
  const [skills, setSkills] = useState<Skill[]>(FALLBACK_SKILLS);

  // Autoplay Showcase Carousel States
  const [selectedTag, setSelectedTag] = useState("All");

  const [profile, setProfile] = useState<ProfileSettings>({
    name: "Jerwin B. Masagca",
    title: "Full-Stack Developer Intern",
    bio: "Full-Stack Developer Intern with hands-on experience building secure web, desktop, and mobile applications. Specializes in backend system structures, database migrations, SSO systems, and RBAC permissions.",
    spline_url: "https://my.spline.design/roomrelaxingcopy-dNXtjCuu7tPa7pG8yhZ5X4ct/",
    avatar_url: "/jerwin_gradpic.JPG",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
    email: "masagca.jerwin.bedro@gmail.com"
  });

  // Observe body class changes to detect active theme
  useEffect(() => {
    const checkTheme = () => {
      setIsWatercolor(document.body.classList.contains("theme-watercolor"));
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // Mouse movement tracker to feed CSS spotlight variables (throttled to rAF, skipped on touch devices)
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let rafId: number | null = null;
    const handleMouseMove = (e: MouseEvent) => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--mouse-x", `${e.clientX}px`);
        document.documentElement.style.setProperty("--mouse-y", `${e.clientY}px`);
        rafId = null;
      });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  // ── Stale-While-Revalidate data fetching with localStorage cache ─────────
  useEffect(() => {
    // Helper: merge raw Supabase profile data into a ProfileSettings shape
    const mergeProfile = (pData: any, prev: ProfileSettings): ProfileSettings => ({
      ...prev,
      ...pData,
      name: pData.name?.trim() || prev.name || "Jerwin B. Masagca",
      title: pData.title?.trim() || prev.title || "Full-Stack Developer",
      bio: pData.bio?.trim() || prev.bio,
      // Strip query params for stable comparison — avoids false dataChanged() diffs
      avatar_url: pData.avatar_url
        ? pData.avatar_url.split('?')[0]
        : prev.avatar_url,
    });

    // ── Phase 1: Instantly hydrate state from localStorage cache ──────────
    const cachedProfile = readCache<ProfileSettings>(CACHE_KEYS.profile);
    const cachedProjects = readCache<Project[]>(CACHE_KEYS.projects);
    const cachedExperiences = readCache<Experience[]>(CACHE_KEYS.experiences);
    const cachedEducation = readCache<Education[]>(CACHE_KEYS.education);
    const cachedSkills = readCache<Skill[]>(CACHE_KEYS.skills);

    const hasCache = !!(cachedProfile || cachedProjects || cachedExperiences || cachedEducation || cachedSkills);

    if (cachedProfile?.data) setProfile((prev) => ({ ...prev, ...cachedProfile.data }));
    if (cachedProjects?.data?.length) setProjects(cachedProjects.data);
    else if (hasCache) setProjects(FALLBACK_PROJECTS);
    if (cachedExperiences?.data?.length) setExperiences(cachedExperiences.data);
    else if (hasCache) setExperiences(FALLBACK_EXPERIENCES);
    if (cachedEducation?.data?.length) setEducationList(cachedEducation.data);
    else if (hasCache) setEducationList(FALLBACK_EDUCATION);
    if (cachedSkills?.data?.length) setSkills(cachedSkills.data);
    else if (hasCache) setSkills(FALLBACK_SKILLS);

    // If we had cached data, immediately remove loading state
    if (hasCache) setLoading(false);

    // ── Phase 2: Check if ALL caches are still fresh — skip network entirely ─
    const allFresh =
      isCacheFresh(CACHE_KEYS.profile) &&
      isCacheFresh(CACHE_KEYS.projects) &&
      isCacheFresh(CACHE_KEYS.experiences) &&
      isCacheFresh(CACHE_KEYS.education) &&
      isCacheFresh(CACHE_KEYS.skills);

    if (allFresh) {
      // Cache is completely fresh — nothing to do
      return;
    }

    // ── Phase 3: Background refresh from Supabase ────────────────────────
    async function refreshFromSupabase() {
      const [profileResult, projectsResult, experiencesResult, educationResult, skillsResult] = await Promise.allSettled([
        supabase.from("profile_settings").select("*").limit(1).maybeSingle(),
        supabase.from("projects").select("*").order("created_at", { ascending: false }),
        supabase.from("experiences").select("*").order("created_at", { ascending: true }),
        supabase.from("education").select("*").order("created_at", { ascending: true }),
        supabase.from("skills").select("*").order("created_at", { ascending: true }),
      ]);

      // Process Profile — only update state if data actually changed
      if (profileResult.status === "fulfilled" && !profileResult.value.error && profileResult.value.data) {
        const pData = profileResult.value.data;
        const merged = mergeProfile(pData, profile);
        if (!cachedProfile?.data || dataChanged(cachedProfile.data, merged)) {
          // If the avatar URL changed, preload the new image before updating state
          // so the browser already has it cached and the swap is instant (no flash)
          const newAvatarUrl = merged.avatar_url;
          const currentAvatarUrl = cachedProfile?.data?.avatar_url || profile.avatar_url;
          if (newAvatarUrl && newAvatarUrl !== currentAvatarUrl) {
            const preload = new window.Image();
            preload.src = newAvatarUrl;
            preload.onload = () => setProfile(merged);
            preload.onerror = () => setProfile(merged); // still update on error
          } else {
            setProfile(merged);
          }
        }
        writeCache(CACHE_KEYS.profile, merged);
      }

      // Process Projects
      if (projectsResult.status === "fulfilled" && !projectsResult.value.error && projectsResult.value.data?.length) {
        const fresh = projectsResult.value.data;
        if (!cachedProjects?.data || dataChanged(cachedProjects.data, fresh)) {
          setProjects(fresh);
        }
        writeCache(CACHE_KEYS.projects, fresh);
      } else if (!cachedProjects?.data?.length) {
        setProjects(FALLBACK_PROJECTS);
      }

      // Process Experiences
      if (experiencesResult.status === "fulfilled" && !experiencesResult.value.error && experiencesResult.value.data?.length) {
        const fresh = experiencesResult.value.data;
        if (!cachedExperiences?.data || dataChanged(cachedExperiences.data, fresh)) {
          setExperiences(fresh);
        }
        writeCache(CACHE_KEYS.experiences, fresh);
      } else if (!cachedExperiences?.data?.length) {
        setExperiences(FALLBACK_EXPERIENCES);
      }

      // Process Education
      if (educationResult.status === "fulfilled" && !educationResult.value.error && educationResult.value.data?.length) {
        const fresh = educationResult.value.data;
        if (!cachedEducation?.data || dataChanged(cachedEducation.data, fresh)) {
          setEducationList(fresh);
        }
        writeCache(CACHE_KEYS.education, fresh);
      } else if (!cachedEducation?.data?.length) {
        setEducationList(FALLBACK_EDUCATION);
      }

      // Process Skills
      if (skillsResult.status === "fulfilled" && !skillsResult.value.error && skillsResult.value.data?.length) {
        const fresh = skillsResult.value.data;
        if (!cachedSkills?.data || dataChanged(cachedSkills.data, fresh)) {
          setSkills(fresh);
        }
        writeCache(CACHE_KEYS.skills, fresh);
      } else if (!cachedSkills?.data?.length) {
        setSkills(FALLBACK_SKILLS);
      }

      setLoading(false);
    }

    refreshFromSupabase();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage("");

    const { CyberAlert } = await import("@/lib/sweetalert");

    try {
      // 1. Direct Web3Forms submission
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: "23877881-655b-43dc-bdcb-a9944279d51d",
          subject: `🚀 Portfolio Message from ${contactForm.name}`,
          from_name: `${contactForm.name} (Portfolio)`,
          name: contactForm.name,
          email: contactForm.email,
          message: contactForm.message,
        }),
      }).catch((err) => console.warn("Direct Web3Forms client dispatch error:", err));

      // 2. Dispatch to server-side API (saves to Supabase + server-side email dispatch)
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });

      if (!res.ok) {
        throw new Error("Server response was not ok");
      }

      CyberAlert.success("Message Sent", "Thank you! Your message has been received and delivered to Jerwin.");
      setSuccessMessage("Thank you! Your message has been sent.");
      setContactForm({ name: "", email: "", message: "" });
    } catch (err: any) {
      console.warn("Could not send via /api/contact, falling back to direct database insert:", err);
      try {
        const { error } = await supabase.from("contacts").insert([contactForm]);
        if (error) throw error;
        CyberAlert.success("Message Received", "Thank you! Your message has been saved.");
        setSuccessMessage("Thank you! Message received.");
        setContactForm({ name: "", email: "", message: "" });
      } catch (dbErr: any) {
        try {
          const stored = localStorage.getItem("sim_contacts");
          const list = stored ? JSON.parse(stored) : [];
          list.push({
            id: Math.random().toString(),
            created_at: new Date().toISOString(),
            ...contactForm
          });
          localStorage.setItem("sim_contacts", JSON.stringify(list));
          CyberAlert.success("Message Saved", "Message stored successfully.");
          setSuccessMessage("Message received.");
          setContactForm({ name: "", email: "", message: "" });
        } catch (storageErr) {
          console.error("Local storage fallback failed:", storageErr);
          CyberAlert.error("Message Failed", "Could not send message. Please try emailing directly.");
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = Array.from(new Set(skills.map(s => s.category)));

  // Dynamic tags filtering
  const allTags = ["All", ...Array.from(new Set(projects.flatMap(p => p.tags || [])))];
  const filteredProjects = selectedTag === "All"
    ? projects
    : projects.filter(p => p.tags?.includes(selectedTag));

  // ── 3-Card Carousel state & navigation ──────────────────────────────────
  const [trackIndex, setTrackIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const numProjects = filteredProjects.length;
  const repeatCount = numProjects < 4 ? 5 : 3;
  const middleSetOffset = Math.floor(repeatCount / 2) * numProjects;

  // Build cloned array with stable keys
  const repeatedProjects = React.useMemo(() => {
    if (numProjects === 0) return [];
    if (numProjects === 1) return [{ project: filteredProjects[0], key: `${filteredProjects[0].id}-single`, originalIndex: 0 }];
    const list: { project: Project; key: string; originalIndex: number }[] = [];
    for (let c = 0; c < repeatCount; c++) {
      filteredProjects.forEach((proj, idx) => {
        list.push({
          project: proj,
          key: `${proj.id}-copy-${c}-${idx}`,
          originalIndex: idx,
        });
      });
    }
    return list;
  }, [filteredProjects, numProjects, repeatCount]);

  // Active project index (0 .. numProjects - 1)
  const activeProjectIndex = numProjects > 0
    ? ((trackIndex % numProjects) + numProjects) % numProjects
    : 0;

  // Initialize trackIndex when filter changes
  useEffect(() => {
    if (numProjects > 1) {
      setIsTransitioning(false);
      setTrackIndex(middleSetOffset);
    } else {
      setTrackIndex(0);
    }
  }, [selectedTag, numProjects, middleSetOffset]);

  const nextSlide = useCallback(() => {
    if (numProjects <= 1) return;
    setIsTransitioning(true);
    setTrackIndex((prev) => prev + 1);
  }, [numProjects]);

  const prevSlide = useCallback(() => {
    if (numProjects <= 1) return;
    setIsTransitioning(true);
    setTrackIndex((prev) => prev - 1);
  }, [numProjects]);

  const goToProject = useCallback((targetIdx: number) => {
    if (numProjects <= 1) return;
    let diff = targetIdx - activeProjectIndex;
    if (diff > numProjects / 2) diff -= numProjects;
    if (diff < -numProjects / 2) diff += numProjects;
    setIsTransitioning(true);
    setTrackIndex((prev) => prev + diff);
  }, [numProjects, activeProjectIndex]);

  const goToTrackIndex = useCallback((targetTrackIndex: number) => {
    if (numProjects <= 1) return;
    setIsTransitioning(true);
    setTrackIndex(targetTrackIndex);
  }, [numProjects]);

  const handleTransitionEnd = useCallback(() => {
    if (numProjects <= 1) return;
    const minSafe = numProjects;
    const maxSafe = (repeatCount - 1) * numProjects;

    if (trackIndex < minSafe || trackIndex >= maxSafe) {
      const normalized = middleSetOffset + activeProjectIndex;
      setIsTransitioning(false);
      setTrackIndex(normalized);
    }
  }, [numProjects, repeatCount, trackIndex, middleSetOffset, activeProjectIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const deltaX = touchStartX.current - touchEndX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  // Autoplay
  useEffect(() => {
    if (isCarouselPaused || numProjects <= 1) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [nextSlide, isCarouselPaused, numProjects]);

  return (
    <div className="flex flex-col min-h-screen text-white bg-transparent font-sans selection:bg-cyan-500/20 relative overflow-hidden">

      {/* Living Liquid Pastel Mesh Canvas (Light Mode / Stripe Style) */}
      {isWatercolor && (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#f8fafc]">
          {/* Subtle architectural dot grid texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-45" />

          {/* Living Pastel Gradient Mesh Orbs */}
          <div className="light-mesh-orb-1" />
          <div className="light-mesh-orb-2" />
          <div className="light-mesh-orb-3" />
          <div className="light-mesh-orb-4" />

          {/* Soft ambient lighting diffusion */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#f8fafc]/50 via-transparent to-[#f8fafc]/30 pointer-events-none" />
        </div>
      )}

      {/* Interactive mouse tracking spotlight */}
      <div className="mouse-spotlight pointer-events-none" />

      {/* Base faint dot grid */}
      <div className="bg-dot-grid pointer-events-none" />

      {/* Highlight grid revealed only around the cursor (Magnifying spotlight lens) */}
      <div className="bg-dot-grid-highlight pointer-events-none" />



      {/* Floating Background Glow Orbs */}
      <div className="glow-orb-1" />
      <div className="glow-orb-2" />
      <div className="glow-orb-3" />

      {/* Scrollable Main Content Container */}
      <div className="relative z-10 flex-grow w-full">

        {/* ========================================================================= */}
        {/* HERO SECTION */}
        {/* ========================================================================= */}
        <section id="home" className="min-h-[calc(100vh-4rem)] flex flex-col justify-center py-8 lg:py-6">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

              {/* Left Column: Bio, Call-to-actions (Identity Focus) */}
              <div className="lg:col-span-7 space-y-6 text-left flex flex-col items-start">
                {/* Role */}
                <ScrollReveal variant="fadeInDown" delay={0}>
                  <p className="text-xs sm:text-sm font-mono font-semibold text-cyan-400 uppercase tracking-[0.2em]">
                    {profile.title}
                  </p>
                </ScrollReveal>

                {/* Big Typography Intro */}
                <ScrollReveal variant="fadeInUp" delay={80}>
                  <h1 className="font-syne text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-none text-white">
                    Hi, I&apos;m{" "}
                    <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                      {profile.name || "Jerwin B. Masagca"}
                    </span>
                  </h1>
                </ScrollReveal>

                {/* Bio text */}
                <ScrollReveal variant="fadeInUp" delay={160}>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                    {profile.bio}
                  </p>
                </ScrollReveal>

                {/* Action Buttons */}
                <ScrollReveal variant="fadeInUp" delay={400}>
                  {/* Actions / CTA Buttons */}
                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#projects"
                      onClick={(e) => {
                        e.preventDefault();
                        window.dispatchEvent(new CustomEvent("nav-link-clicked"));
                        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
                        window.history.pushState(null, "", "#projects");
                      }}
                      className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-semibold text-sm transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.25)] hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] flex items-center gap-2 cursor-pointer"
                    >
                      <span>Explore Work</span>
                      <ChevronRight className="w-4 h-4" />
                    </a>
                    <a
                      href="#contact"
                      onClick={(e) => {
                        e.preventDefault();
                        window.dispatchEvent(new CustomEvent("nav-link-clicked"));
                        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
                        window.history.pushState(null, "", "#contact");
                      }}
                      className="px-5 py-2.5 rounded-xl border border-white/10 hover:border-cyan-400/40 bg-white/5 hover:bg-cyan-500/10 text-slate-200 hover:text-white font-medium text-sm transition-all duration-300 flex items-center gap-2 cursor-pointer"
                    >
                      Contact Me
                    </a>
                  </div>
                </ScrollReveal>
              </div>

              {/* Right Column: Clean Framed Profile Portrait Card */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end w-full">
                <ScrollReveal variant="slideInRight" delay={150} duration={700}>
                  <div className="relative group w-full max-w-[340px] md:max-w-[360px] rounded-[2rem] border border-white/10 hover:border-cyan-400/35 bg-slate-950/85 backdrop-blur-xl p-4 shadow-2xl transition-colors duration-300">
                    {/* Portrait photo */}
                    <div className="profile-photo-container relative w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-900 group/photo">
                      <Image
                        src={profile.avatar_url || "/jerwin_gradpic.JPG"}
                        alt={profile.name}
                        width={340}
                        height={340}
                        priority
                        unoptimized={(profile.avatar_url || "").startsWith("http")}
                        className="absolute inset-0 w-full h-full object-cover group-hover/photo:scale-105 transition-transform duration-700 ease-out z-[1]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none z-[2]" />
                    </div>

                    {/* Card bottom details */}
                    <div className="pt-3.5 pb-1 px-1.5 flex justify-between items-center gap-3">
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-syne text-sm font-bold text-white tracking-wide truncate">
                          {profile.name || "Jerwin B. Masagca"}
                        </h3>
                        <p className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider leading-none truncate">
                          {profile.title}
                        </p>
                      </div>

                      <div className="text-[10px] font-mono text-slate-400 text-right space-y-0.5 flex-shrink-0">
                        <div className="text-slate-200 font-semibold">Quezon City, PH</div>
                        <div className="text-[9px] text-slate-400"><ManilaTime compact /> PHT</div>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* PROJECTS SECTION */}
        {/* ========================================================================= */}
        <section id="projects" className="py-20 md:py-28 border-t border-white/5 bg-slate-950/10">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">

            {/* Heading */}
            <ScrollReveal variant="fadeInUp">
              <div className="text-center space-y-3 max-w-3xl mx-auto">
                <h2 className="font-syne text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                  Featured Work
                </h2>
                <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                  Systems, applications, and tools I have built. Filter by technology to explore.
                </p>
              </div>
            </ScrollReveal>

            {/* Filter Pills */}
            <ScrollReveal variant="fadeInUp" delay={100}>
              <div className="flex flex-wrap gap-2 justify-center mt-10 mb-12">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold font-mono border transition-all duration-300 ${selectedTag === tag
                      ? "bg-cyan-400 text-slate-950 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                      : "bg-white/5 text-slate-400 border-white/10 hover:border-cyan-500/30 hover:text-white"
                      }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </ScrollReveal>

            {/* Projects Carousel */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
              </div>
            ) : filteredProjects.length > 0 ? (
              <ScrollReveal variant="fadeInUp" delay={200}>
                {numProjects === 1 ? (
                  // Single Project Centered Highlight
                  <div className="max-w-2xl mx-auto px-4">
                    <ProjectCard project={filteredProjects[0]} isHighlighted={true} />
                  </div>
                ) : (
                  // 3-Card Continuous Sliding Carousel (Center Highlighted, Sides Shadowed)
                  <div
                    className="relative w-full max-w-7xl mx-auto"
                    onMouseEnter={() => setIsCarouselPaused(true)}
                    onMouseLeave={() => setIsCarouselPaused(false)}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                  >
                    {/* Carousel Viewport — tight gaps, same-size cards */}
                    <div className="overflow-hidden py-6 px-0 [--slide-w:78%] sm:[--slide-w:48%] lg:[--slide-w:34%]">
                      <div
                        className="flex will-change-transform items-stretch"
                        style={{
                          transform: `translateX(calc((50% - var(--slide-w) / 2) - ${trackIndex} * var(--slide-w)))`,
                          transition: isTransitioning ? 'transform 650ms cubic-bezier(0.25, 1, 0.5, 1)' : 'none',
                        }}
                        onTransitionEnd={(e) => {
                          if (e.target !== e.currentTarget) return;
                          handleTransitionEnd();
                        }}
                      >
                        {repeatedProjects.map((item, idx) => {
                          const isHighlighted = idx === trackIndex;
                          return (
                            <div
                              key={item.key}
                              style={{
                                flex: '0 0 var(--slide-w)',
                                width: 'var(--slide-w)',
                              }}
                              className={`px-1.5 sm:px-2 transition-all duration-500 ease-out select-none ${
                                isHighlighted
                                  ? 'opacity-100 z-20 relative'
                                  : 'opacity-50 hover:opacity-70 z-10 cursor-pointer relative'
                              }`}
                            >
                              <ProjectCard
                                project={item.project}
                                isHighlighted={isHighlighted}
                                onSelect={() => goToTrackIndex(idx)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Navigation Arrows */}
                    <button
                      onClick={prevSlide}
                      className="absolute left-1 sm:left-3 md:left-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-900/90 border border-white/20 text-white hover:text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400/60 transition-all flex items-center justify-center backdrop-blur-md shadow-2xl hover:scale-110 active:scale-95 cursor-pointer"
                      aria-label="Previous project"
                    >
                      <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>
                    <button
                      onClick={nextSlide}
                      className="absolute right-1 sm:right-3 md:right-6 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-900/90 border border-white/20 text-white hover:text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400/60 transition-all flex items-center justify-center backdrop-blur-md shadow-2xl hover:scale-110 active:scale-95 cursor-pointer"
                      aria-label="Next project"
                    >
                      <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    {/* Dot Indicators & Counter */}
                    <div className="flex flex-col items-center justify-center gap-3 mt-6">
                      {/* Blue Indicator Dots */}
                      <div className="flex items-center gap-2">
                        {filteredProjects.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => goToProject(idx)}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              idx === activeProjectIndex
                                ? "w-8 bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.6)]"
                                : "w-2 bg-white/20 hover:bg-white/40"
                            }`}
                            aria-label={`Go to project ${idx + 1}`}
                          />
                        ))}
                      </div>

                      {/* Number counter placed underneath the dots in a separate row */}
                      {filteredProjects.length > 2 && (
                        <div className="text-[11px] font-mono text-cyan-400/90 bg-cyan-500/10 border border-cyan-500/20 px-3 py-0.5 rounded-full font-bold shadow-sm">
                          {String(activeProjectIndex + 1).padStart(2, '0')} / {String(filteredProjects.length).padStart(2, '0')}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </ScrollReveal>
            ) : (
              <div className="text-center py-20 text-slate-500 font-mono text-sm">
                No projects found matching the selected criteria.
              </div>
            )}

          </div>
        </section>

        {/* ========================================================================= */}
        {/* EXPERIENCE & EDUCATION SECTION */}
        {/* ========================================================================= */}
        <section id="experience" className="py-20 md:py-28 border-t border-white/5">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">

            {/* Heading */}
            <ScrollReveal variant="fadeInUp">
              <div className="text-center space-y-3 max-w-3xl mx-auto mb-16">
                <h2 className="font-syne text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                  Experience &amp; Education
                </h2>
                <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                  My professional experience and academic background.
                </p>
              </div>
            </ScrollReveal>

            {/* Columns Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-stretch">

              {/* Experience Column */}
              <div className="space-y-8">
                <ScrollReveal variant="fadeInDown" delay={100}>
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/20">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <h3 className="font-syne text-xl sm:text-2xl font-bold text-white uppercase tracking-wider">
                      Professional Experience
                    </h3>
                  </div>
                </ScrollReveal>

                <div className="relative pl-6 border-l-2 border-cyan-500/20 space-y-12 ml-4">
                  {experiences.map((exp, idx) => (
                    <ScrollReveal key={exp.id || idx} variant="fadeInUp" delay={150 + idx * 120} duration={800}>
                      <div className="relative group">
                        {/* Node circle */}
                        <div className="absolute -left-[30px] top-1.5 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        </div>

                        <div className="space-y-3">
                          <span className="inline-block rounded-lg bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-400 font-mono">
                            {exp.duration}
                          </span>

                          <div>
                            <h4 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                              {exp.role}
                            </h4>
                            <p className="text-sm text-slate-400 font-medium">
                              {exp.company}
                            </p>
                          </div>

                          {Array.isArray(exp.description) ? (
                            <ul className="list-disc pl-5 text-sm text-slate-400 space-y-2 leading-relaxed">
                              {exp.description.map((item, dIdx) => (
                                <li key={dIdx} className="hover:text-slate-300 transition-colors">
                                  {item}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-sm text-slate-400 leading-relaxed">
                              {exp.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </div>

              {/* Education Column */}
              <div className="space-y-8">
                <ScrollReveal variant="fadeInDown" delay={150}>
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/20">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <h3 className="font-syne text-xl sm:text-2xl font-bold text-white uppercase tracking-wider">
                      Education
                    </h3>
                  </div>
                </ScrollReveal>

                <div className="relative pl-6 border-l-2 border-cyan-500/20 space-y-12 ml-4">
                  {educationList.map((edu, idx) => (
                    <ScrollReveal key={edu.id || idx} variant="fadeInUp" delay={200 + idx * 120} duration={800}>
                      <div className="relative group">
                        {/* Node circle */}
                        <div className="absolute -left-[30px] top-1.5 w-3.5 h-3.5 rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        </div>

                        <div className="space-y-3">
                          <span className="inline-block rounded-lg bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 text-xs font-semibold text-cyan-400 font-mono">
                            {edu.year}
                          </span>

                          <div>
                            <h4 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
                              {edu.degree}
                            </h4>
                            <p className="text-sm text-slate-400 font-medium">
                              {edu.school}
                            </p>
                          </div>
                        </div>
                      </div>
                    </ScrollReveal>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* SKILLS SECTION */}
        {/* ========================================================================= */}
        <section id="skills" className="py-20 md:py-28 border-t border-white/5 bg-slate-950/10">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">

            {/* Heading */}
            <ScrollReveal variant="fadeInUp">
              <div className="text-center space-y-3 max-w-3xl mx-auto mb-16">
                <h2 className="font-syne text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                  Technical Skills
                </h2>
                <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                  Languages, frameworks, databases, and tools I work with.
                </p>
              </div>
            </ScrollReveal>

            {/* Skills Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {categories.map((cat, idx) => (
                <ScrollReveal key={idx} variant="fadeInUp" delay={idx * 100}>
                  <div className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4 h-full">
                    <div className="space-y-1.5">
                      <span className="text-xs font-mono font-extrabold text-cyan-400 uppercase tracking-widest">
                        {cat}
                      </span>
                      <h3 className="font-syne text-lg font-bold text-white">
                        {cat === "Backend" ? "Server & Logic Structures" :
                          cat === "Frontend" ? "User Interface Systems" :
                            cat === "Database" ? "Data Storage & Relational Design" :
                              cat === "Tools" ? "Development Utilities" : "Core Competencies"}
                      </h3>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {skills.filter(s => s.category === cat).map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="inline-flex items-center rounded-xl bg-white/5 hover:bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-cyan-400 border border-white/10 hover:border-cyan-500/20 transition-all duration-300 cursor-default"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              ))}
            </div>

          </div>
        </section>

        {/* ========================================================================= */}
        {/* INTERACTIVE 3D ROBOT CENTERPIECE SECTION */}
        {/* ========================================================================= */}
        <section id="workspace" className="py-20 md:py-28 border-t border-white/5 bg-slate-950/5">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
            <ScrollReveal variant="fadeInUp">
              <div className="text-center space-y-3 max-w-4xl mx-auto mb-16">
                <h2 className="font-syne text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                  3D Robot Companion
                </h2>
                <p className="text-sm md:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
                  Move your cursor across the canvas to interact with the 3D scene.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="zoomIn" delay={150}>
              <div className="max-w-5xl mx-auto w-full h-[460px] sm:h-[500px] lg:h-[540px] relative rounded-3xl overflow-hidden border border-white/10 bg-slate-950/40 shadow-2xl group">
                <LazySplineIframe
                  src="https://my.spline.design/r4xbotlet39sworktogetherversion-jdIpYzWb4LqQdvkLbeG64nuy/"
                  title="3D Robot Companion"
                />
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* CONTACT SECTION */}
        {/* ========================================================================= */}
        <section id="contact" className="py-20 md:py-28 border-t border-white/5">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">

            {/* Heading */}
            <ScrollReveal variant="fadeInUp">
              <div className="text-center space-y-3 max-w-3xl mx-auto mb-16">
                <h2 className="font-syne text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white">
                  Get in Touch
                </h2>
                <p className="text-sm md:text-base text-slate-400 leading-relaxed">
                  Have an opportunity, project inquiry, or question? Send me a message below.
                </p>
              </div>
            </ScrollReveal>

            {/* Content Grid: Clean 2-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">

              {/* Left Column: Contact Info Card */}
              <div className="lg:col-span-5 flex flex-col justify-between glass-card p-8 rounded-3xl border border-white/10 bg-slate-950/40 backdrop-blur-xl shadow-2xl space-y-6">
                <div>
                  <h3 className="font-syne text-2xl font-bold text-white tracking-tight">
                    Let&apos;s Connect
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                    Open to software engineering roles, full-stack opportunities, and technical collaborations.
                  </p>
                </div>

                <div className="space-y-4 pt-2 border-t border-white/5">
                  <div className="flex items-center gap-3.5 text-slate-300">
                    <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-cyan-400 flex-shrink-0">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-mono font-semibold uppercase leading-none mb-1">Email</div>
                      <a href={`mailto:${profile.email}`} className="text-sm font-semibold hover:text-cyan-400 transition-colors">
                        {profile.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 text-slate-300">
                    <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-cyan-400 flex-shrink-0">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-mono font-semibold uppercase leading-none mb-1">Location</div>
                      <div className="text-sm font-semibold">Quezon City, Metro Manila, Philippines</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 text-slate-300">
                    <div className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-cyan-400 flex-shrink-0">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-mono font-semibold uppercase leading-none mb-1">Local Time</div>
                      <div className="text-sm font-semibold text-cyan-300">Manila (GMT+8) • <ManilaTime /></div>
                    </div>
                  </div>
                </div>

                {/* Social Links */}
                <div className="flex gap-3 pt-4 border-t border-white/5">
                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-cyan-500/10 text-slate-300 hover:text-cyan-400 border border-white/10 hover:border-cyan-500/30 transition-all duration-300 flex items-center justify-center gap-2 text-xs font-semibold font-mono shadow-sm"
                    >
                      <GithubIcon className="w-4 h-4 fill-current" />
                      <span>GITHUB</span>
                    </a>
                  )}
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-cyan-500/10 text-slate-300 hover:text-cyan-400 border border-white/10 hover:border-cyan-500/30 transition-all duration-300 flex items-center justify-center gap-2 text-xs font-semibold font-mono shadow-sm"
                    >
                      <LinkedinIcon className="w-4 h-4 fill-current" />
                      <span>LINKEDIN</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Right Column: Contact form */}
              <form onSubmit={handleContactSubmit} className="lg:col-span-7 flex flex-col justify-between glass-card p-8 rounded-3xl border border-white/10 bg-slate-950/40 backdrop-blur-xl shadow-2xl space-y-6">
                <div>
                  <h3 className="font-syne text-xl font-bold text-white">
                    Send a Message
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    I&apos;ll get back to you as soon as possible.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Your Name</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="e.g. John Doe"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all duration-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Email Address</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="e.g. john@example.com"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Write your message here..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition-all duration-300 resize-none"
                  />
                </div>

                <div className="space-y-4 pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-950/20 border-t-slate-950 rounded-full animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>

                  {successMessage && (
                    <p className="text-xs text-emerald-400 text-center font-mono animate-fadeIn">
                      {successMessage}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-white/5 bg-slate-950/20 text-center text-slate-500 font-mono text-[11px] tracking-wide">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2">
            <span>© 2026 {profile.name || "Jerwin B. Masagca"}. All rights reserved.</span>
            <span>Quezon City, Philippines</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
