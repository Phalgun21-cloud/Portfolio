import type { PortfolioConfig } from "@/types/portfolio";

// DEMO CONFIGURATION: Every identity, career, project, education, and recognition
// detail is fictional and exists solely to demonstrate the portfolio design.
export const portfolio: PortfolioConfig = {
  isDemo:true,demoNotice:"Fictional demo content — replace this file with verified information.",
  profile:{name:"Phalgun Bhirud",initials:"PB",role:"AI & Data Science Student · Full-Stack Developer",tagline:"Full-stack apps • Applied AI • Data",description:"Second-year B.Tech student in Artificial Intelligence & Data Science, building full-stack applications and applied-AI tools.",location:"Bengaluru, India",email:"hello@example.com",availability:"Open to internships & collaborations",resumeUrl:"/resume.pdf",bio:["I’m a second-year B.Tech student specialising in Artificial Intelligence and Data Science.","I build full-stack web applications and explore applied AI through hands-on projects and hackathons."]},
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
  proof:[{value:"05",label:"Product case studies"},{value:"14",label:"Core technologies"},{value:"WEB + AI",label:"Primary focus"}],
  socials:[{label:"GitHub",url:"#demo-github"},{label:"LinkedIn",url:"#demo-linkedin"}],
  skills:[{title:"Frontend",skills:["React","Next.js","TypeScript","Tailwind CSS"]},{title:"Backend",skills:["Node.js","Express","Python"]},{title:"Data",skills:["PostgreSQL","Redis","MongoDB"]},{title:"Cloud",skills:["Docker","AWS"]},{title:"AI",skills:["OpenAI","Vector Search"]}],
  technologies:[
    {name:"React",category:"frontend",description:"Component systems for product interfaces.",usedFor:["Reusable components","Interactive interfaces","Application state"]},
    {name:"Next.js",category:"frontend",description:"Production full-stack web delivery.",usedFor:["Server rendering","App routing","Full-stack products"]},
    {name:"TypeScript",category:"frontend",description:"Reliable application architecture.",usedFor:["Typed contracts","Safer refactoring","Shared domain models"]},
    {name:"Tailwind CSS",category:"frontend",description:"Systematic interface styling.",usedFor:["Responsive layouts","Design tokens","Component styling"]},
    {name:"Node.js",category:"backend",description:"APIs and realtime product services.",usedFor:["API services","Realtime features","Background jobs"]},
    {name:"Express",category:"backend",description:"Focused backend services and routing.",usedFor:["HTTP endpoints","Middleware","Service integrations"]},
    {name:"Python",category:"backend",description:"Automation and AI services.",usedFor:["AI workflows","Data processing","Task automation"]},
    {name:"PostgreSQL",category:"data",description:"Reliable relational product data.",usedFor:["Relational models","Transactional data","Query optimization"]},
    {name:"Redis",category:"data",description:"Caching, queues, and presence.",usedFor:["Response caching","Job queues","Session storage"]},
    {name:"MongoDB",category:"data",description:"Flexible document data models.",usedFor:["Document storage","Evolving schemas","Content systems"]},
    {name:"Docker",category:"cloud",description:"Portable deployment workflows.",usedFor:["Containerized services","Local environments","Repeatable releases"]},
    {name:"AWS",category:"cloud",description:"Production cloud infrastructure.",usedFor:["Cloud hosting","Object storage","Managed services"]},
    {name:"OpenAI",category:"ai",description:"Context-aware AI experiences.",usedFor:["Product assistants","Structured generation","Document intelligence"]},
    {name:"Vector Search",category:"ai",description:"Grounded semantic retrieval.",usedFor:["Semantic search","Knowledge retrieval","Relevant context"]}],
  projects:[
    {id:"nexus",number:"01",title:"Nexus AI",category:"AI Productivity",year:"2026",status:"Demo concept",summary:"One calm place to ask a team’s knowledge a question and get an answer that shows its sources.",problem:"Decisions live in five different tools, so people ask the same questions twice.",solution:"Grounded search over documents and notes, with every answer linked back to where it came from.",features:["Context-aware assistant","Document intelligence","Semantic search"],role:"Product engineering",technologies:["Next.js","TypeScript","OpenAI","PostgreSQL","Prisma"],featured:true,visual:"violet"},
    {id:"orbit",number:"02",title:"Orbit Commerce",category:"Headless Commerce",year:"2026",status:"Demo concept",summary:"A quick, quiet storefront where finding the right thing takes a sentence and buying it takes a step.",problem:"Shoppers wade through filters and lose momentum long before checkout.",solution:"Predictive search, a focused product view, and a checkout that asks only for what it needs.",features:["Predictive search","Personalized discovery","Fluid checkout"],role:"Frontend architecture",technologies:["Next.js","Stripe","GraphQL","Sanity","Motion"],featured:true,visual:"cyan"},
    {id:"pulse",number:"03",title:"Pulse Analytics",category:"Realtime Analytics",year:"2025",status:"Demo concept",summary:"Live data, reduced to the few signals that deserve attention right now.",problem:"Crowded dashboards show everything and explain nothing.",solution:"A single live view that flags what changed, why it matters, and what to look at next.",features:["Live event streams","Anomaly signals","Decision summaries"],role:"Full-stack engineering",technologies:["React","TypeScript","Node.js","PostgreSQL","Recharts"],featured:true,visual:"green"},
    {id:"nova",number:"04",title:"Nova Deploy",category:"Developer Platform",year:"2025",status:"Demo concept",summary:"A release screen that stays calm: every build, check and rollback in one line of sight.",problem:"Release state is scattered across logs, chats and dashboards when it matters most.",solution:"One pipeline view with clear state, detail on demand, and controls that are hard to misuse.",features:["Build pipelines","Release checks","Rollback controls"],role:"Product design & engineering",technologies:["Next.js","Docker","Node.js","Redis","AWS"],featured:true,visual:"blue"},
    {id:"atlas",number:"05",title:"Atlas Knowledge",category:"Knowledge Search",year:"2024",status:"Demo concept",summary:"Search for large, living knowledge bases, where every answer can be traced and checked.",problem:"As documentation grows it gets harder to find and harder still to trust.",solution:"Semantic retrieval that maps how sources relate and cites each one it used.",features:["Semantic search","Source citations","Content ownership"],role:"AI product engineering",technologies:["Next.js","Python","Vector Search","PostgreSQL","AI APIs"],featured:true,visual:"purple"}],
  experience:[
    {title:"Hackathon Participant",organization:"Student & open hackathons",period:"2025 — Present",location:"India · Online",summary:"Small teams, short clocks, working prototypes.",highlights:["Shipped end-to-end prototypes within event deadlines.","Worked across frontend, APIs and AI integrations.","Presented demos and iterated on judge and mentor feedback."],technologies:["React","Node.js","Python","OpenAI"]},
    {title:"Full-Stack & Applied-AI Projects",organization:"Independent",period:"2024 — Present",location:"Remote",summary:"Self-directed work that takes an idea from sketch to deployment.",highlights:["Built full-stack web applications with typed APIs and databases.","Experimented with applied AI: search, summaries and assistants.","Deployed projects and refined them through testing and feedback."],technologies:["Next.js","TypeScript","PostgreSQL","Vector Search"]},
    {title:"Student Developer Community",organization:"College tech club",period:"2025 — Present",location:"Bengaluru",summary:"Learning alongside peers through workshops, reviews and shared builds.",highlights:["Joined workshops on web development and machine learning.","Collaborated on group builds and peer code reviews."],technologies:["Git","Docker"]},
  ],
  education:[{title:"B.Tech, Artificial Intelligence & Data Science",organization:"Demo Institute of Technology",period:"2025 — 2029",location:"Bengaluru",highlights:["Second year · machine learning, data systems and software engineering."]},{title:"Senior Secondary (Science)",organization:"Demo Senior Secondary School",period:"2023 — 2025",location:"Bengaluru",highlights:["Physics, Chemistry, Mathematics and Computer Science."]}],
  achievements:[
    {id:"hackathon",title:"AI Product Hackathon Winner",issuer:"DevSprint Labs",date:"2026",description:"Built an AI knowledge assistant prototype recognized for product clarity and technical implementation.",category:"Competition",visual:"violet"},{id:"react",title:"Advanced React Certification",issuer:"Frontend Institute",date:"2025",description:"Completed advanced frontend architecture and performance certification.",category:"Certification",visual:"blue"},{id:"opensource",title:"Open Source Contributor Recognition",issuer:"OpenCode Community",date:"2025",description:"Recognized for contributions to developer tooling and documentation.",category:"Recognition",visual:"green"},{id:"cloud",title:"Cloud Architecture Certification",issuer:"Demo Cloud Academy",date:"2025",description:"Completed a production cloud architecture and operational reliability programme.",category:"Certification",visual:"cyan"},{id:"ui",title:"UI Engineering Challenge Finalist",issuer:"Design Systems Collective",date:"2024",description:"Selected as a finalist for a scalable interface-system implementation.",category:"Competition",visual:"orange"}],
};
