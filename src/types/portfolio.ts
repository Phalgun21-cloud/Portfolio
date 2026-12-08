export interface SocialLink { label: string; url: string; }
export interface SkillGroup { title: string; skills: string[]; }
export interface Technology {
  name: string;
  category: "frontend" | "backend" | "data" | "cloud" | "ai";
  description: string;
  usedFor: [string, string, string];
}
/* A kind of product, and the technologies it is built from, layer by layer. */
export interface StackBlueprint { id: string; name: string; summary: string; stack: string[]; }
export interface Project { id:string; number:string; title:string; category:string; year:string; status:string; summary:string; problem:string; solution:string; features:string[]; role:string; technologies:string[]; github?:string; demo?:string; caseStudy?:string; featured:boolean; visual:"violet"|"blue"|"cyan"|"green"|"orange"|"purple"; }
export interface TimelineItem { title:string; organization:string; period:string; location?:string; summary?:string; highlights:string[]; technologies?:string[]; }
export interface Achievement { id:string; title:string; issuer:string; date:string; description:string; category:string; url?:string; visual:"violet"|"blue"|"cyan"|"green"|"orange"; }
export interface PortfolioConfig {
  isDemo:boolean; demoNotice:string;
  profile: { name: string; initials: string; role: string; tagline: string; description: string; location: string; email: string; availability: string; resumeUrl: string | null; bio: string[]; };
  hero:{ role:string; stages:{ verb:string; word:string; name:string; note:string }[]; description:[string, string]; primary:{ label:string; href:string }; secondary:{ label:string; href:string } };
  about:{ headline:[string, string]; lead:string; bio:string[]; profile:{ label:string; value:string; note?:string }[]; workflow:{ label:string; text:string }[] };
  proof:{label:string;value:string}[]; socials:SocialLink[]; skills:SkillGroup[]; technologies:Technology[]; blueprints:StackBlueprint[]; toolkit:string[]; projects:Project[]; experience:TimelineItem[]; education:TimelineItem[]; achievements:Achievement[];
}
