import type { PortfolioConfig } from "@/types/portfolio";

// DEMO CONFIGURATION: Every identity, career, project, education, and recognition
// detail is fictional and exists solely to demonstrate the portfolio design.
export const portfolio: PortfolioConfig = {
  isDemo:true,demoNotice:"Fictional demo content — replace this file with verified information.",
  profile:{name:"Phalgun Bhirud",initials:"PB",role:"AI & Data Science Student · Full-Stack Developer",tagline:"Full-stack apps • Applied AI • Data",description:"Second-year B.Tech student in Artificial Intelligence & Data Science, building full-stack applications and applied-AI tools.",location:"Pune, India",email:"hello@example.com",availability:"Open to internships & collaborations",resumeUrl:"/resume.pdf",bio:["I’m a second-year B.Tech student specialising in Artificial Intelligence and Data Science.","I build full-stack web applications and explore applied AI through hands-on projects and hackathons."]},
  hero:{
    role:"AI & Data Science student, full-stack developer",
    stages:[
      {verb:"shape",word:"ideas",name:"Idea",note:"Find the one worth building"},
      {verb:"train",word:"models",name:"Model",note:"Teach it to understand"},
      {verb:"ship",word:"products",name:"Product",note:"Put it in people’s hands"},
    ],
    description:["Full-stack software with applied AI,","used where it earns its place and taken all the way from a first sketch to something people rely on."],
    primary:{label:"See the work",href:"#projects"},secondary:{label:"Get in touch",href:"#contact"},
  },
  about:{
    headline:["An engineer","in the making."],
    lead:"Curious by habit, practical by training. I learn a thing by building it until it holds.",
    bio:[
      "I like the whole journey of a product: the first rough sketch, the data model underneath, the interface on top, and the quiet work that makes it dependable.",
      "Most of what I make is full-stack web software. Lately I’ve been putting models to work inside real products rather than leaving them in notebooks: search that understands, summaries that cite, assistants that stay on task.",
      "Hackathons taught me to choose. With a few hours and a small team you find out what matters, cut the rest, and ship something that stands up in front of people.",
    ],
    profile:[
      {label:"Studies",value:"B.Tech in Artificial Intelligence & Data Science",note:"Second year"},
      {label:"Builds with",value:"TypeScript, React, Node.js and Python, end to end"},
      {label:"Works by",value:"Small steps, early demos, honest testing"},
      {label:"Now exploring",value:"Retrieval, grounded answers and AI-powered products"},
    ],
    workflow:[
      {label:"Understand",text:"Start with the person and the problem, not the stack."},
      {label:"Shape",text:"Sketch the smallest version worth using."},
      {label:"Build",text:"Make it work end to end, then make it good."},
      {label:"Refine",text:"Test, simplify, polish, and repeat."},
    ],
  },
  proof:[{value:"05",label:"Product case studies"},{value:"24",label:"Core technologies"},{value:"WEB + AI",label:"Primary focus"}],
  socials:[{label:"GitHub",url:"#demo-github"},{label:"LinkedIn",url:"#demo-linkedin"}],
  skills:[{title:"Frontend",skills:["React","Next.js","TypeScript","Tailwind CSS","Three.js"]},{title:"Backend",skills:["Node.js","Express","Python","FastAPI","NextAuth"]},{title:"Data",skills:["PostgreSQL","MySQL","MongoDB","Prisma","Supabase"]},{title:"Tools",skills:["Docker","Git"]},{title:"AI",skills:["OpenAI","Gemini","Groq","PyTorch","YOLO","OpenCV","scikit-learn"]}],
  technologies:[
    {name:"React",category:"frontend",description:"Component-driven product interfaces.",usedFor:["Reusable components","Interactive dashboards","Client-side routing"]},
    {name:"Next.js",category:"frontend",description:"Full-stack React apps, from routing to rendering.",usedFor:["Server rendering","App Router","API routes"]},
    {name:"TypeScript",category:"frontend",description:"Typed code across frontend and backend.",usedFor:["Typed APIs","Shared types","Safer refactors"]},
    {name:"Tailwind CSS",category:"frontend",description:"Fast, consistent, responsive styling.",usedFor:["Responsive layouts","Design tokens","Component styling"]},
    {name:"Three.js",category:"frontend",description:"3D graphics in the browser.",usedFor:["3D visualisation","Interactive scenes","React Three Fiber"]},
    {name:"Node.js",category:"backend",description:"JavaScript services and APIs.",usedFor:["REST APIs","Scheduled jobs","File processing"]},
    {name:"Express",category:"backend",description:"Lean HTTP servers and middleware.",usedFor:["Routing & middleware","Auth & rate limiting","Validation with Zod"]},
    {name:"Python",category:"backend",description:"AI, data and automation work.",usedFor:["Data processing","Model pipelines","System agents"]},
    {name:"FastAPI",category:"backend",description:"Fast, typed Python APIs.",usedFor:["REST endpoints","Pydantic models","Serving ML features"]},
    {name:"NextAuth",category:"backend",description:"Sign-in and sessions for web apps.",usedFor:["Credential login","Protected routes","JWT sessions"]},
    {name:"PostgreSQL",category:"data",description:"Relational data you can rely on.",usedFor:["Relational schemas","Row-level security","pgvector search"]},
    {name:"MySQL",category:"data",description:"Proven relational storage.",usedFor:["Transactional data","SQLAlchemy models","Migrations"]},
    {name:"MongoDB",category:"data",description:"Flexible document data.",usedFor:["Document models","Mongoose schemas","Evolving data"]},
    {name:"Prisma",category:"data",description:"Type-safe database access.",usedFor:["Schema modelling","Typed queries","Migrations"]},
    {name:"Supabase",category:"data",description:"Postgres with auth, realtime and functions.",usedFor:["Auth","Realtime updates","Edge functions"]},
    {name:"Docker",category:"cloud",description:"Same environment everywhere.",usedFor:["Containerised services","Local stacks","Compose setups"]},
    {name:"Git",category:"cloud",description:"Version control and team workflow.",usedFor:["Branching","Code reviews","Team collaboration"]},
    {name:"OpenAI",category:"ai",description:"LLM features inside real products.",usedFor:["Insights & summaries","Structured output","Assistants"]},
    {name:"Gemini",category:"ai",description:"Google's models for chat and analysis.",usedFor:["Health Q&A assistants","Content analysis","Server-side AI"]},
    {name:"Groq",category:"ai",description:"Very fast LLM inference.",usedFor:["Feedback classification","Streaming answers","Vercel AI SDK"]},
    {name:"PyTorch",category:"ai",description:"Deep learning in Python.",usedFor:["Model training","GPU inference","Computer vision"]},
    {name:"YOLO",category:"ai",description:"Real-time object detection.",usedFor:["Person detection","Live video","Edge inference"]},
    {name:"OpenCV",category:"ai",description:"Image and video processing.",usedFor:["Image pipelines","Tracking","Optical detection"]},
    {name:"scikit-learn",category:"ai",description:"Classic machine learning.",usedFor:["Classification","Anomaly scoring","Feature pipelines"]}],
  blueprints:[
    {id:"insights",name:"AI insights platform",summary:"Customer feedback in, clustered themes and answers out, behind a secure login.",stack:["Next.js","TypeScript","Tailwind CSS","NextAuth","Prisma","PostgreSQL","Groq","Git"]},
    {id:"booking",name:"Booking platform",summary:"Two portals, live appointment slots and an assistant for general questions.",stack:["React","TypeScript","Tailwind CSS","Supabase","PostgreSQL","Gemini","Git"]},
    {id:"dashboard",name:"Analytics dashboard",summary:"Sales and stock data turned into forecasts, risk flags and plain-language insights.",stack:["React","Tailwind CSS","Node.js","Express","MongoDB","OpenAI","Gemini"]},
    {id:"vision",name:"Computer vision",summary:"Live camera feeds analysed in real time to find, track and follow what matters.",stack:["Python","FastAPI","PyTorch","YOLO","OpenCV","Docker"]},
    {id:"secure",name:"Secure exam system",summary:"Encrypted question vaults, scheduled release and anomaly checks across the exam lifecycle.",stack:["Next.js","TypeScript","Tailwind CSS","Python","FastAPI","MySQL","scikit-learn","Docker"]},
    {id:"3d",name:"3D health visualisation",summary:"Interactive 3D views with AI-assisted explanations on a typed API.",stack:["Next.js","Three.js","TypeScript","Node.js","Express","MongoDB","OpenAI","Gemini"]}],
  toolkit:["Vite","Framer Motion","Recharts","Zod","JWT","Vercel AI SDK","Vitest","Pytest"],
  projects:[
    {id:"nexus",number:"01",title:"Nexus AI",category:"AI Productivity",year:"2026",status:"Demo concept",summary:"One calm place to ask a team’s knowledge a question and get an answer that shows its sources.",problem:"Decisions live in five different tools, so people ask the same questions twice.",solution:"Grounded search over documents and notes, with every answer linked back to where it came from.",features:["Context-aware assistant","Document intelligence","Semantic search"],role:"Product engineering",technologies:["Next.js","TypeScript","OpenAI","PostgreSQL","Prisma"],featured:true,visual:"violet"},
    {id:"orbit",number:"02",title:"Orbit Commerce",category:"Headless Commerce",year:"2026",status:"Demo concept",summary:"A quick, quiet storefront where finding the right thing takes a sentence and buying it takes a step.",problem:"Shoppers wade through filters and lose momentum long before checkout.",solution:"Predictive search, a focused product view, and a checkout that asks only for what it needs.",features:["Predictive search","Personalized discovery","Fluid checkout"],role:"Frontend architecture",technologies:["Next.js","TypeScript","Prisma","MySQL","Framer Motion"],featured:true,visual:"cyan"},
    {id:"pulse",number:"03",title:"Pulse Analytics",category:"Realtime Analytics",year:"2025",status:"Demo concept",summary:"Live data, reduced to the few signals that deserve attention right now.",problem:"Crowded dashboards show everything and explain nothing.",solution:"A single live view that flags what changed, why it matters, and what to look at next.",features:["Live event streams","Anomaly signals","Decision summaries"],role:"Full-stack engineering",technologies:["React","TypeScript","Node.js","PostgreSQL","Recharts"],featured:true,visual:"green"},
    {id:"nova",number:"04",title:"Nova Deploy",category:"Developer Platform",year:"2025",status:"Demo concept",summary:"A release screen that stays calm: every build, check and rollback in one line of sight.",problem:"Release state is scattered across logs, chats and dashboards when it matters most.",solution:"One pipeline view with clear state, detail on demand, and controls that are hard to misuse.",features:["Build pipelines","Release checks","Rollback controls"],role:"Product design & engineering",technologies:["Next.js","Node.js","Express","MySQL","Docker"],featured:true,visual:"blue"},
    {id:"atlas",number:"05",title:"Atlas Knowledge",category:"Knowledge Search",year:"2024",status:"Demo concept",summary:"Search for large, living knowledge bases, where every answer can be traced and checked.",problem:"As documentation grows it gets harder to find and harder still to trust.",solution:"Semantic retrieval that maps how sources relate and cites each one it used.",features:["Semantic search","Source citations","Content ownership"],role:"AI product engineering",technologies:["Next.js","Python","FastAPI","PostgreSQL","OpenAI"],featured:true,visual:"purple"}],
  experience:[
    {title:"Software Development Intern",organization:"Neuroverse Software Solutions",period:"6 months",location:"Internship",summary:"My first internship: six months building software alongside a working development team.",highlights:["Worked as a software development intern for six months.","Contributed to development tasks inside a professional team workflow.","Learned to ship through code reviews, feedback and iteration."]},
    {title:"Development Intern",organization:"Zidio Development",period:"Internship",location:"Internship",summary:"Built an AI insights platform that turns customer feedback into clustered themes and answers.",highlights:["Built a Next.js and TypeScript app behind a secure NextAuth login.","Used Groq LLMs to classify feedback and group it into themes.","Modelled the data with Prisma on PostgreSQL."],technologies:["Next.js","TypeScript","Tailwind CSS","NextAuth","Prisma","PostgreSQL","Groq"]}],
  education:[{title:"B.Tech, Artificial Intelligence & Data Science",organization:"Demo Institute of Technology",period:"2025 — 2029",location:"Pune",highlights:["Second year · machine learning, data systems and software engineering."]},{title:"Senior Secondary (Science)",organization:"Demo Senior Secondary School",period:"2023 — 2025",location:"Pune",highlights:["Physics, Chemistry, Mathematics and Computer Science."]}],
  achievements:[
    {id:"hackathon",title:"AI Product Hackathon Winner",issuer:"DevSprint Labs",date:"2026",description:"Built an AI knowledge assistant prototype recognized for product clarity and technical implementation.",category:"Competition",visual:"violet"},{id:"react",title:"Advanced React Certification",issuer:"Frontend Institute",date:"2025",description:"Completed advanced frontend architecture and performance certification.",category:"Certification",visual:"blue"},{id:"opensource",title:"Open Source Contributor Recognition",issuer:"OpenCode Community",date:"2025",description:"Recognized for contributions to developer tooling and documentation.",category:"Recognition",visual:"green"},{id:"cloud",title:"Cloud Architecture Certification",issuer:"Demo Cloud Academy",date:"2025",description:"Completed a production cloud architecture and operational reliability programme.",category:"Certification",visual:"cyan"},{id:"ui",title:"UI Engineering Challenge Finalist",issuer:"Design Systems Collective",date:"2024",description:"Selected as a finalist for a scalable interface-system implementation.",category:"Competition",visual:"orange"}],
};
