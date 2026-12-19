window.projects = [
  {
    title: "Aegis",
    artwork: "aegis",
    accent: "#9bd9fa",
    featuredIn: "cloud",
    skills: {
      cloud: "Investigate errors in CloudWatch using temporary AWS credentials.",
      ai: "A Bedrock agent investigates CloudWatch logs and suggests what to check next.",
      cyber: "Limit access to logs and record the agent’s actions for review."
    },
    category: "Cloud operations",
    summary: "Investigate an AWS error without writing a log query.",
    tags: ["Amazon Bedrock", "CloudWatch", "AWS STS"],
    question: "Where do you start when all you have is an error message?",
    problem: "Reviewers could describe what went wrong, but finding the right logs in CloudWatch meant asking an engineer for help.",
    approach: "I built a guided investigation. The reviewer picks a log source and a symptom. A Bedrock agent looks for evidence and recommends the next check.",
    outcome: "In my capstone demo, reviewers could see what the agent checked, how long it took and what each investigation cost.",
    steps: [
      ["Choose a log source", "The reviewer narrows the search to a source and an issue type before the agent starts reading logs."],
      ["Grant temporary access", "AWS STS issues short-lived credentials. The Bedrock agent searches CloudWatch within that scope."],
      ["Review the evidence", "Aegis returns findings and a suggested next step. The action log, latency and cost stay with the investigation."]
    ]
  },
  {
    title: "Warden",
    artwork: "warden",
    accent: "#c3b3f7",
    featuredIn: "ai",
    skills: {
      cloud: "Run an MCP server on Amazon Bedrock AgentCore.",
      ai: "Warden limits an agent to approved security checks.",
      cyber: "Restrict which DevSecOps operations an agent can perform."
    },
    category: "AI security",
    summary: "Give an AI agent access to one security check without handing it the whole tool.",
    tags: ["MCP", "Bedrock AgentCore", "DevSecOps"],
    question: "Who decides what an AI agent can run?",
    problem: "A security tool might let someone inspect a build and also change it. An agent asked to inspect that build needs only the first operation.",
    approach: "I put a Model Context Protocol (MCP) server between the agent and the tool. I choose which operations the server makes available.",
    outcome: "In the prototype, an agent can request an approved check. A prompt alone can’t expose an operation I left out of Warden.",
    steps: [
      ["Define the boundary", "I identify the individual DevSecOps operations an agent needs for its task."],
      ["Expose the approved checks", "The MCP server runs on Amazon Bedrock AgentCore. Each exposed operation gives the agent a specific way to use the underlying tool."],
      ["Keep the decision in code", "The agent can choose among the exposed checks. Adding a new capability requires a change to the server."]
    ]
  },
  {
    title: "Hifz",
    artwork: "hifz",
    accent: "#93dccb",
    skills: { mobile: "Practice Quran memorization offline on iPhone." },
    category: "iOS development",
    summary: "Loop a Quran passage on iPhone and keep the reciter’s natural rhythm.",
    tags: ["SwiftUI", "AVFoundation", "Arabic typography"],
    question: "Why did my recitation stop at every verse?",
    problem: "I practice by listening to a few verses on repeat. Every time the player switched files, a small gap broke the rhythm I was trying to memorize.",
    approach: "I made the iPhone play the passage as one local track. The Arabic highlighting follows the audio. When I recite from memory, I can reveal a single word if I get stuck.",
    outcome: "I use Hifz for my own practice. Automated checks cover layouts for all 114 surahs and playback samples from five reciters.",
    steps: [
      ["Choose a passage", "For example, I can select verses 1 through 5 of Al-Muddaththir, choose a reciter and set the gap between verses to zero."],
      ["Build a continuous track", "AVFoundation decodes the selected audio into a temporary track on the phone. Each verse keeps a start time within the passage."],
      ["Follow the reciter", "The player uses those times to move the highlight, then loops back to verse 1. Focus mode hides the text for recall practice."]
    ]
  },
  {
    title: "DevSecOps Pipeline",
    artwork: "pipeline",
    accent: "#efc098",
    featuredIn: "cyber",
    skills: {
      cyber: "Block releases when source or dependency checks find high or critical risks."
    },
    category: "Software supply chain",
    summary: "Stop risky releases in GitLab while letting lower-severity fixes move through review.",
    tags: ["GitLab CI", "SAST", "SBOM"],
    question: "Which findings should stop a release?",
    problem: "The team wanted to check AI-generated code before shipping. My first rules blocked too many builds, and developers needed a clearer reason to stop.",
    approach: "I tested the rules across repositories and separated findings that needed immediate action from issues the team could address later.",
    outcome: "High and critical findings stopped the build. Developers still saw lower-severity issues and guidance. I documented the rules for the team.",
    steps: [
      ["Inspect the source", "GitLab CI runs static application security testing (SAST) to flag risks in the code being reviewed."],
      ["Check the dependencies", "A software bill of materials (SBOM) identifies the packages in the build, so the checks also cover code the team imports."],
      ["Decide whether to release", "A high or critical finding blocks the build. A lower-severity finding stays in the report for follow-up."]
    ]
  }
];
