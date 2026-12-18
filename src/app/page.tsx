import HomeClient, { InitialPortfolioData } from "@/components/HomeClient";
import {
  Project,
  ProfileSettings,
  Experience,
  Education,
  Skill,
  supabase,
} from "@/lib/supabase";

export const revalidate = 60;

const DEFAULT_PROFILE: ProfileSettings = {
  name: "Jerwin B. Masagca",
  title: "Full-Stack Developer",
  bio: "I build practical, full-stack applications with a focus on backend systems, clean interfaces, and reliable data.",
  spline_url: "https://my.spline.design/roomrelaxingcopy-dNXtjCuu7tPa7pG8yhZ5X4ct/",
  avatar_url: "/jerwin_gradpic.JPG",
  github: "https://github.com/jerwinmasagca",
  linkedin: "https://www.linkedin.com/in/jerwin-masagca-889815340",
  email: "masagca.jerwin.bedro@gmail.com",
};

const FALLBACK_PROJECTS: Project[] = [
  {
    id: "1",
    title: "Dawnasyon: A Smart Relief Distribution System",
    description:
      "Architected and developed a community relief system alone. Features SQLite persistence, Face ID Biometrics, Email 2FA, QR Verification, and Gemini AI chatbot.",
    image_url:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=800",
    project_url: "#",
    github_url: "https://github.com",
    tags: ["React", "Node.js", "SQLite", "PHP", "Tailwind CSS", "Gemini API"],
  },
  {
    id: "2",
    title: "Kyusi Esports Community System",
    description:
      "Developed the responsive frontend portal for the school organization using HTML, CSS, JavaScript, and Bootstrap. Built pages for blogs, announcements, and events.",
    image_url:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800",
    project_url: "#",
    github_url: "https://github.com",
    tags: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "Git"],
  },
  {
    id: "3",
    title: "Supabase Admin Dashboard Integration",
    description:
      "A secure, modern, real-time database management interface featuring schema visualizations, activity logs, and instant CRUD operations.",
    image_url:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800",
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
      "Designed and developed Role-Based Access Control (RBAC) permissions.",
    ],
  },
];

const FALLBACK_EDUCATION: Education[] = [
  {
    id: "1",
    school: "Quezon City University",
    degree: "Bachelor of Science in IT (BSIT)",
    year: "Tertiary",
  },
  {
    id: "2",
    school: "International Christian College",
    degree: "Senior High School",
    year: "Graduated 2022",
  },
  {
    id: "3",
    school: "Doña Rosario High School",
    degree: "High School",
    year: "Graduated 2020",
  },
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

async function getInitialData(): Promise<InitialPortfolioData> {
  const hasSupabase =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
    (process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("http://") ||
      process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("https://"));

  if (!hasSupabase) {
    return {
      profile: DEFAULT_PROFILE,
      projects: FALLBACK_PROJECTS,
      experiences: FALLBACK_EXPERIENCES,
      education: FALLBACK_EDUCATION,
      skills: FALLBACK_SKILLS,
    };
  }

  try {
    const [
      profileRes,
      projectsRes,
      experiencesRes,
      educationRes,
      skillsRes,
    ] = await Promise.allSettled([
      supabase.from("profile_settings").select("*").limit(1).maybeSingle(),
      supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("experiences")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("education")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("skills")
        .select("*")
        .order("created_at", { ascending: true }),
    ]);

    let profile: ProfileSettings = DEFAULT_PROFILE;
    if (
      profileRes.status === "fulfilled" &&
      !profileRes.value.error &&
      profileRes.value.data
    ) {
      const pData = profileRes.value.data;
      profile = {
        ...DEFAULT_PROFILE,
        ...pData,
        name: pData.name?.trim() || DEFAULT_PROFILE.name,
        title: pData.title?.trim() || DEFAULT_PROFILE.title,
        bio: pData.bio?.trim() || DEFAULT_PROFILE.bio,
        avatar_url: pData.avatar_url
          ? pData.avatar_url.split("?")[0]
          : DEFAULT_PROFILE.avatar_url,
      };
    }

    const projects =
      projectsRes.status === "fulfilled" &&
      !projectsRes.value.error &&
      projectsRes.value.data?.length
        ? (projectsRes.value.data as Project[])
        : FALLBACK_PROJECTS;

    const experiences =
      experiencesRes.status === "fulfilled" &&
      !experiencesRes.value.error &&
      experiencesRes.value.data?.length
        ? (experiencesRes.value.data as Experience[])
        : FALLBACK_EXPERIENCES;

    const education =
      educationRes.status === "fulfilled" &&
      !educationRes.value.error &&
      educationRes.value.data?.length
        ? (educationRes.value.data as Education[])
        : FALLBACK_EDUCATION;

    const skills =
      skillsRes.status === "fulfilled" &&
      !skillsRes.value.error &&
      skillsRes.value.data?.length
        ? (skillsRes.value.data as Skill[])
        : FALLBACK_SKILLS;

    return { profile, projects, experiences, education, skills };
  } catch {
    return {
      profile: DEFAULT_PROFILE,
      projects: FALLBACK_PROJECTS,
      experiences: FALLBACK_EXPERIENCES,
      education: FALLBACK_EDUCATION,
      skills: FALLBACK_SKILLS,
    };
  }
}

export default async function Home() {
  const initialData = await getInitialData();
  return <HomeClient initialData={initialData} />;
}
