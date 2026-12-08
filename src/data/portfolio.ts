export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  employmentType: string;
  period: string;
  product: string;
  domain: string;
  highlights: string[];
  technologies: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  context: string;
  summary: string;
  details: string[];
  technologies: string[];
  liveUrl?: string;
  liveLabel?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PORTFOLIO_DATA = {
  personal: {
    name: "Sammed Hunchimare",
    firstName: "SAMMED",
    lastName: "HUNCHIMARE",
    role: "Front-End Developer",
    headlineStack: "React.js | Next.js | TypeScript",
    heroTagline:
      "Building digital experiences with thoughtful interfaces, modern technologies, and a passion for performance.",
    experienceYears: "4+",
    location: "Bengaluru, Karnataka, India",
    shortLocation: "Bengaluru, India",
    phone: "+91 9742460778",
    email: "sammujain03@gmail.com",
    linkedin: "https://linkedin.com/in/sammedhunchimare",
    linkedinDisplay: "linkedin.com/in/sammedhunchimare",
    resumePath: "/Sammed-Hunchimare-Resume.pdf",
    availability: "Open to senior frontend & creative engineering roles",
    summary:
      "Front-End Developer with 4+ years of experience building scalable, responsive web applications with React.js, Next.js and TypeScript across fintech, SaaS and e-commerce products, with additional React Native exposure. Experienced in REST API integration, UI/UX implementation and reusable component development, owning features end-to-end and collaborating closely with backend and product teams.",
  },
  navigation: [
    { label: "Home", href: "#home", id: "home" },
    { label: "About", href: "#about", id: "about" },
    { label: "Experience", href: "#experience", id: "experience" },
    { label: "Projects", href: "#projects", id: "projects" },
    { label: "Skills", href: "#skills", id: "skills" },
    { label: "Contact", href: "#contact", id: "contact" },
  ],
  experience: [
    {
      id: "valueleaf",
      role: "Front-End Developer",
      company: "ValueLeaf Pvt. Ltd.",
      employmentType: "Full-Time",
      period: "Nov 2024 – Present",
      product: "BuddyLoan Application",
      domain: "Fintech Platform",
      highlights: [
        "Build real-time credit score fetching using React.js, Next.js and Tailwind CSS, giving users instant visibility into loan eligibility.",
        "Own the front end for the complete loan lifecycle, including application tracking, disbursal workflows and partner-issue resolution, on a high-traffic fintech platform.",
        "Partner with backend engineers to design and integrate REST APIs, enabling seamless real-time data flow across the application.",
        "Deliver pixel-perfect responsive interfaces backed by a library of reusable, performance-optimized UI components.",
        "Maintain code quality through peer reviews on Bitbucket.",
        "Debug and resolve production issues to keep the platform stable and reliable.",
      ],
      technologies: [
        "React.js",
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "REST APIs",
        "Bitbucket",
      ],
    },
    {
      id: "netraga",
      role: "Front-End Developer",
      company: "Netraga Technologies",
      employmentType: "Full-Time",
      period: "Jan 2023 – Nov 2024",
      product: "Conferbot",
      domain: "No-Code Chatbot Builder (SaaS)",
      highlights: [
        "Architected and shipped a visual drag-and-drop Builder Flow with ReactFlow, enabling non-technical users to design chatbot logic without code.",
        "Integrated advanced third-party APIs to extend platform capabilities and enrich end-user functionality.",
        "Refactored and optimized the codebase for performance and scalability, improving load times and maintainability.",
        "Authored technical documentation and led code refactoring initiatives adopted across the team.",
        "Built Next.js landing pages (Conferbot, Copilotly, TaskhyPhi, Sudhamrit, Softwrcom) and React / React Native apps (Conferbot and Copilotly web and mobile apps).",
      ],
      technologies: [
        "React.js",
        "Next.js",
        "ReactFlow",
        "React Native",
        "JavaScript (ES6+)",
        "REST APIs",
      ],
    },
    {
      id: "littra",
      role: "Front-End Developer",
      company: "Littra Technologies",
      employmentType: "Full-Time",
      period: "Dec 2021 – Dec 2022",
      product: "Littra Shopy",
      domain: "E-commerce Website",
      highlights: [
        "Built secure User and Admin authentication panels, forming the platform's core access-control layer.",
        "Implemented React Router v6 for fast client-side navigation and developed product management flows (Add Product, Multiple Product Page, Single Product Page).",
        "Enabled dynamic theme and language switching for multilingual audiences, with a fully responsive SASS-based UI across devices.",
      ],
      technologies: [
        "React.js",
        "React Router v6",
        "CSS3 / SASS",
        "JavaScript (ES6+)",
        "Responsive Design",
      ],
    },
  ] satisfies ExperienceItem[],
  projects: [
    {
      id: "buddyloan",
      title: "BuddyLoan Fintech Platform",
      category: "High-Traffic Fintech",
      year: "2024 – Present",
      context: "ValueLeaf Pvt. Ltd.",
      summary:
        "End-to-end frontend architecture for real-time credit score fetching, loan eligibility discovery, application tracking and disbursal workflows.",
      details: [
        "Built instant credit score visibility and multi-step loan lifecycle interfaces using React.js, Next.js and Tailwind CSS.",
        "Designed and integrated REST APIs with backend teams while maintaining a library of reusable UI components.",
      ],
      technologies: [
        "React.js",
        "Next.js",
        "Tailwind CSS",
        "REST APIs",
        "TypeScript",
      ],
    },
    {
      id: "conferbot",
      title: "Conferbot Visual Flow Builder",
      category: "SaaS & No-Code Platform",
      year: "2023 – 2024",
      context: "Netraga Technologies",
      summary:
        "Visual drag-and-drop chatbot logic builder powered by ReactFlow, paired with third-party API integrations and cross-platform web and mobile companions.",
      details: [
        "Architected visual node-based builder workflows allowing non-technical users to compose conversational logic without code.",
        "Shipped accompanying Next.js marketing sites (Conferbot, Copilotly, TaskhyPhi, Sudhamrit, Softwrcom) and React Native mobile apps (Conferbot & Copilotly).",
      ],
      technologies: [
        "ReactFlow",
        "React.js",
        "Next.js",
        "React Native",
        "Third-Party APIs",
      ],
    },
    {
      id: "littra-shopy",
      title: "Littra Shopy E-Commerce",
      category: "Commerce & Multilingual UI",
      year: "2021 – 2022",
      context: "Littra Technologies",
      summary:
        "Responsive e-commerce storefront and admin portal featuring secure role-based authentication, catalog workflows, dynamic theming and multilingual switching.",
      details: [
        "Implemented React Router v6 navigation across Add Product, Multiple Product and Single Product management views.",
        "Crafted dynamic theme and language switching atop a modular SASS architecture.",
      ],
      technologies: [
        "React.js",
        "React Router v6",
        "SASS",
        "Responsive Design",
      ],
    },
    {
      id: "petcare",
      title: "Petcare Management System",
      category: "Full-Stack Web Application",
      year: "Featured Project",
      context: "Independent End-to-End Build",
      summary:
        "Independently designed, built and deployed a full-stack application to manage pet profiles, appointments and care records, from concept to live product.",
      details: [
        "Developed the UI with React.js / Next.js, Tailwind CSS and shadcn/ui for clean, responsive care workflows.",
        "Engineered MongoDB persistence and an API layer to handle pet profiles, appointment scheduling and care records.",
      ],
      technologies: [
        "React.js",
        "Next.js",
        "Tailwind CSS",
        "shadcn/ui",
        "MongoDB",
        "REST APIs",
      ],
      liveUrl: "https://petcare-management.vercel.app",
      liveLabel: "petcare-management.vercel.app",
    },
  ] satisfies ProjectItem[],
  skills: [
    {
      category: "Frontend",
      items: [
        "React.js",
        "Next.js",
        "JavaScript (ES6+)",
        "TypeScript",
        "React Native",
        "HTML5",
        "CSS3 / SASS",
      ],
    },
    {
      category: "State & Libraries",
      items: ["Redux", "React Router v6", "ReactFlow"],
    },
    {
      category: "UI & Styling",
      items: [
        "Tailwind CSS",
        "Bootstrap",
        "Ant Design",
        "shadcn/ui",
        "Responsive Design",
      ],
    },
    {
      category: "Backend / Database",
      items: ["REST APIs", "Axios", "MongoDB"],
    },
    {
      category: "Tools & Practices",
      items: ["Git", "GitHub", "GitLab", "Bitbucket", "Agile", "Debugging"],
    },
  ] satisfies SkillGroup[],
  education: {
    degree: "BCA — Computer Applications",
    institution: "KLE's BK BCA College, Chikodi",
    period: "2018 – 2021",
    score: "71.86%",
  },
  languages: [
    { name: "English", level: "Professional" },
    { name: "Hindi", level: "Professional" },
    { name: "Kannada", level: "Native" },
  ],
} as const;

