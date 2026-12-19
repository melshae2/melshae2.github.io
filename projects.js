window.projects = [
  {
    title: "Aegis",
    featuredIn: "cloud",
    skills: {
      cloud: "Investigate errors in CloudWatch using temporary AWS credentials.",
      ai: "A Bedrock agent investigates CloudWatch logs and suggests what to check next.",
      cyber: "Limit access to logs and record the agent’s actions for review."
    },
    category: "Cloud operations",
    summary: "A guided AI assistant for investigating AWS logs without writing a query.",
    tags: ["Amazon Bedrock", "CloudWatch", "AWS STS"],
    problem: "Reviewers could describe the error a user saw but needed help finding the matching CloudWatch logs.",
    approach: "I built a guided interface where reviewers choose a log source and an issue type. A Bedrock agent uses temporary AWS credentials to investigate and records its actions for review.",
    outcome: "I demonstrated the assistant as my internship capstone. It returned findings and recommended next steps, with cost and latency visible for each investigation.",
    url: ""
  },
  {
    title: "Warden",
    featuredIn: "ai",
    skills: {
      cloud: "Run an MCP server on Amazon Bedrock AgentCore.",
      ai: "Warden limits an agent to approved security checks.",
      cyber: "Restrict which DevSecOps operations an agent can perform."
    },
    category: "AI security",
    summary: "A permissions layer that controls which security checks an AI agent can run.",
    tags: ["MCP", "Bedrock AgentCore", "DevSecOps"],
    problem: "An agent may need one security check from a tool that can also perform much more powerful operations.",
    approach: "I built a Model Context Protocol (MCP) server on Amazon Bedrock AgentCore. It exposes only the DevSecOps operations I allow.",
    outcome: "In the prototype, an agent can request a check, but Warden controls which operations are available.",
    url: ""
  },
  {
    title: "Hifz",
    skills: { mobile: "Practice Quran memorization offline on iPhone." },
    category: "iOS development",
    summary: "An offline Quran reader for listening, memorizing and recalling passages.",
    tags: ["SwiftUI", "AVFoundation", "Arabic typography"],
    problem: "When I practiced a passage, the audio cut out between verses. I wanted to hear the reciter’s natural rhythm and follow along in Arabic.",
    approach: "I render the selected verses into one local audio track and use timestamps to highlight each verse. In Focus mode, I can hide the text and reveal one word at a time.",
    outcome: "I use Hifz on my iPhone. Its automated checks cover the reading layout for all 114 surahs and passage playback samples from five reciters.",
    url: ""
  },
  {
    title: "DevSecOps Pipeline",
    featuredIn: "cyber",
    skills: {
      cyber: "Block releases when source or dependency checks find high or critical risks."
    },
    category: "Software supply chain",
    summary: "A GitLab pipeline that blocks releases with high or critical security findings.",
    tags: ["GitLab CI", "SAST", "SBOM"],
    problem: "A team needed a way to review AI-generated code before release. My first set of rules blocked too many builds.",
    approach: "I combined source code scanning with a software bill of materials to check dependencies. I tested the rules across repositories and adjusted which findings could stop a release.",
    outcome: "High and critical findings blocked the build. Lower-severity issues stayed visible with guidance for developers. I demonstrated the pipeline and wrote an operating guide for the team.",
    url: ""
  }
];
