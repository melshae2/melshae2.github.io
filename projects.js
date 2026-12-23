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
    skills: { mobile: "Practice Quran memorization by repetition on iPhone or the web." },
    category: "iOS and web",
    summary: "Memorize the Quran by repeating a chosen range of ayahs.",
    tags: ["SwiftUI", "AVFoundation", "Arabic typography"],
    repo: "https://github.com/melshae2/hifz",
    question: "Why did my recitation stop at every verse?",
    problem: "I practice by listening to a few verses on repeat. Every time the player switched files, a small gap broke the rhythm I was trying to memorize.",
    approach: "Hifz is a web page for the Mac and a SwiftUI iPhone app. Pick a surah and an ayah range, repeat each ayah or the whole passage, leave a silent gap to recite back, change speed or hide the text. The public version includes no recitations: you add your own audio files.",
    outcome: "I use Hifz for my own practice. An automated check confirms that the Quran text still matches the Tanzil Project’s file, with all 114 surahs and 6,236 ayahs. Built with AI coding tools, including Claude Code.",
    steps: [
      ["Choose a passage", "Pick a surah, the first and last ayah, and how often to repeat."],
      ["Listen and repeat", "The player moves through the ayahs you chose. The iPhone app also has a “Build up” mode and lock-screen controls."],
      ["Recite from memory", "Set a silent gap after the audio, or hide the text. The iPhone app can reveal it a word at a time."]
    ],
    decisions: [
      ["Check the text, never edit it", "The Quran text is the Tanzil Project’s file, kept exactly as downloaded. A checksum and verse-by-verse comparison catch changes."],
      ["Join the audio on the phone", "For continuous passage playback, the iPhone app joins the audio into one local track and keeps each ayah’s start time, so the text can follow."],
      ["Play the pause as audio", "The iPhone app generates silence for the recite-back gap because a timer alone can stop while the screen is locked."]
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
  },
  {
    title: "Cert Buddy",
    artwork: "certbuddy",
    accent: "#8cbcff",
    skills: { cloud: "Track missed AWS practice-exam questions by topic." },
    category: "Browser extension",
    summary: "Save the practice-exam questions you miss and see which topics to review.",
    tags: ["Chrome extension", "Manifest V3", "JavaScript"],
    repo: "https://github.com/melshae2/cert-buddy",
    question: "Which topics are costing you points?",
    problem: "I built this while studying for the AWS SAP-C02 exam. My practice scores didn’t tell me what to study next.",
    approach: "Cert Buddy is a Chrome extension for Tutorials Dojo and Udemy practice exams. When the site reveals a wrong answer, it saves the question, your answer and the correct one, then groups misses by topic. Automatic topics cover AWS SAP-C02, and Udemy support is more limited. It asks before saving anything, has no account or server, and makes no network requests. It is not affiliated with AWS, Udemy or Tutorials Dojo.",
    outcome: "273 automated checks cover saving, deleting, capturing and the popup, using made-up questions and a mock practice page. Built with AI coding tools, including Claude Code.",
    steps: [
      ["Take a practice exam", "Answer as usual. You can log how sure you are, and Deep mode asks before the answer is revealed on Tutorials Dojo."],
      ["Capture the miss", "A small “captured” label appears. Open it to note why you missed the question."],
      ["Review by topic", "The popup groups a session’s misses, ranks weak areas and lists the facts you marked to memorize."]
    ],
    decisions: [
      ["Watch the result, not the click", "The extension looks for the site’s correct or incorrect result, so capture doesn’t depend on a save button."],
      ["Merge retakes", "A fingerprint of the normalized question text keeps one record with a history of attempts."],
      ["Keep data in the browser", "Records live in chrome.storage.local. If storage fills up, the oldest daily copies are dropped first to protect the live data. JSON export is the backup."]
    ]
  }
];
