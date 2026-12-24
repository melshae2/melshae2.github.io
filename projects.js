window.projects = [
  {
    title: "Mission Control",
    artwork: "missioncontrol",
    accent: "#ffc27a",
    featuredIn: "ai",
    wide: true,
    skills: {
      ai: "Run a team of AI coding agents that plan, write and review code."
    },
    category: "Multi-agent coding",
    summary: "A team of AI agents that plans, writes and reviews code. It ran 114 coding tasks in 11 hours.",
    tags: ["Python", "SQLite", "WebGL"],
    question: "Can a team of AI agents build software I can trust?",
    problem: "One AI agent can write code quickly, but someone still has to plan the work, check it and catch mistakes. With several agents on two Macs, I was doing all of that by hand.",
    approach: "I designed a system that splits the job. One Claude agent plans the work, other Claude and Gemini agents write the code, and another reviews every change. A live dashboard shows who is working, what is blocked and how much AI usage is left.",
    outcome: "In one overnight run, it worked through 114 coding tasks in 11 hours. Tests and AI review sent 26 back for fixes, approved 109 and rejected 5. Approved work still waits for me before it is merged. The video uses made-up tasks and ends on the real dashboard. Built with AI coding tools, including Claude Code.",
    steps: [
      ["Plan the work", "One agent breaks a goal into small tasks, with clear checks for each one."],
      ["Write and test", "Each task gets its own copy of the code, so agents can’t overwrite each other. Automated tests run on every change."],
      ["Review and decide", "Another agent reviews the change and sends it back if something is wrong. I make the final call before anything is merged."]
    ],
    decisions: [
      ["Keep it on my own machine", "The page is served only on the local computer, and the server sends a fixed list of files."],
      ["Say when data is old", "Each panel shows when it was last updated. If a reading stops, the page says so instead of showing the old number as current."],
      ["Watch, don’t control", "The dashboard shows the work. Starting, approving and publishing happen elsewhere, so a stray click can’t set an agent off."]
    ]
  },
  {
    title: "Aegis",
    artwork: "aegis",
    accent: "#9bd9fa",
    featuredIn: "cloud",
    skills: {
      cloud: "Diagnose failed AWS jobs from their CloudWatch logs.",
      ai: "Rules make the diagnosis. Claude on Amazon Bedrock explains the same evidence.",
      cyber: "Read logs with least-privilege IAM roles defined in Terraform."
    },
    category: "Cloud operations",
    summary: "Find out why an AWS job failed, with the log records to back it up.",
    tags: ["Amazon Bedrock", "CloudWatch", "Terraform"],
    question: "Can you check how the tool reached its answer?",
    problem: "I designed Aegis for a capstone in July. That design passed findings between several AI agents, and I couldn’t trace how they would reach a diagnosis.",
    approach: "In November I rebuilt a simpler version on my own AWS account. Fixed queries collect the logs, rules I can inspect make the diagnosis, and Claude explains it from the same records.",
    outcome: "Every finding points back to the log records behind it. When the records are missing, Aegis says so instead of giving an all-clear.",
    steps: [
      ["Collect the evidence", "Fixed CloudWatch Logs Insights queries pull the failed job’s records. Aegis saves exactly what each query returned."],
      ["Make the diagnosis", "Inspectable rules decide what went wrong. If the records are missing, the answer is “undetermined.”"],
      ["Explain the finding", "Claude Sonnet on Amazon Bedrock reads the same records and explains the result, citing the ones it used."]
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
  },
  {
    title: "LoopPrep",
    artwork: "loopprep",
    accent: "#ffc062",
    skills: { ai: "Practice interviews with an AI voice that runs on the Mac." },
    category: "Interview practice",
    summary: "Practice Amazon-style interviews with follow-up questions based on your answer.",
    tags: ["JavaScript", "Python", "Local AI"],
    question: "Could I defend that answer if they kept asking?",
    problem: "I was preparing for AWS interviews. Rehearsing alone was easy. The hard part was the follow-up question I hadn’t planned for.",
    approach: "LoopPrep has two sides. In Develop, you outline an answer. In Test, you give it from memory and get follow-ups based on what you said. A full loop has four simulated interviewers, and a Solutions Architect track adds technical scenarios.",
    outcome: "A working prototype I built for my own preparation. It has 166 general questions and an offline version that opens as a single file. Not affiliated with Amazon. Built with AI coding tools, including Codex.",
    steps: [
      ["Outline the answer", "Pick a role, a level and a question, then write the situation, task, action and result."],
      ["Answer from memory", "The outline stays hidden. Follow-ups look for missing evidence, such as a result without a number."],
      ["Review and retry", "Each saved answer has feedback, and weak topics come back in the daily practice plan."]
    ]
  },
  {
    title: "Career Studio",
    artwork: "careerstudio",
    accent: "#9fd0ee",
    skills: {},
    category: "Job search",
    summary: "Fit a Word résumé to a job posting without inventing experience.",
    tags: ["Python", "SQLite", "No dependencies"],
    repo: "https://github.com/melshae2/career-studio",
    question: "Does my résumé show what this job asks for?",
    problem: "Every posting asks for something slightly different. Rewriting a résumé by hand is slow, and automatic rewriting can add things that aren’t true.",
    approach: "Career Studio reads a résumé and a job description, then suggests which bullets to put first. You edit the wording. It warns you when an edit adds a number, a name or a stronger role that the original doesn’t show, and tracks applications and follow-ups.",
    outcome: "325 automated tests cover résumés, tracking, backups and safety checks. The screens use a fictional résumé and made-up jobs. Built with AI coding tools, including Claude Code.",
    steps: [
      ["Choose a role", "Paste a job description or pick a saved one. Roles are ranked by how well they match."],
      ["Reorder the evidence", "Matching bullets move up. Terms your résumé doesn’t support are listed separately."],
      ["Download and track", "Save a tailored Word file, set a follow-up date and keep the version you sent."]
    ],
    decisions: [
      ["Suggest, don’t write", "The app changes the order of your bullets. It never makes up new ones."],
      ["Keep it local", "It runs on your computer only, and the page needs a new secret key each time it starts."]
    ]
  }
];
