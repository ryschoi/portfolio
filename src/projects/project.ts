export type Project = {
    id: number;
    active: boolean;
    name: string;
    path: string;
    summary: string;
    // what the project is and what I did, in about two sentences
    twoLiner: string;
    type: string;
    team: string[];
    role: string;
    // free-form "what it was and what I did", e.g. "Design Lead at Sandbox NU"
    roleSummary: string;
    medium: string;
    tools: string;
    year: number;
    timeline: string;
    tags: string[];
    vertical: boolean;
    frontImage: string;
    overview: string;
};