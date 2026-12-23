// All page copy and screen data. Boxes are [x, y, w, h] on a 1440 x 900 screen.
export const CRM_URL = "https://app.vartilo.tech/login";
export const SCREEN_W = 1440;
export const SCREEN_H = 900;

export type Box = [number, number, number, number];
export type ShapeName = "cross" | "heart" | "triangle" | "star" | "blob" | "crescent";
export type Hotspot = { box: Box; title: string; text: string };
export type Shot = {
  id: string;
  tab: string;
  title: string;
  text: string;
  /** Real product screen. Absent for the typographic planes in chapter six. */
  screen?: string;
  alt?: string;
  lifts?: Box[];
  hotspots?: Hotspot[];
  plane?: "governance" | "themes" | "mobile";
};
export type Chapter = {
  n: string;
  short: string;
  title: string;
  story: string;
  accent: string;
  shape: ShapeName;
  shots: Shot[];
};

export const chapters: Chapter[] = [
  {
    n: "01",
    short: "SIM Gateway",
    title: "The SIM stays. The rep can change.",
    story:
      "When a rep leaves, you never lose your customer number or wait for a replacement SIM. Remove their access, reassign the line, and the next rep takes the call.",
    accent: "#9AAB63",
    shape: "triangle",
    shots: [
      {
        id: "telephony",
        tab: "Hardware & SIMs",
        title: "Every SIM, its signal and its limit",
        text: "See each GSM port live. Daily caps, hourly pacing and cooldown timers protect the line, and a shared pool takes over when one SIM needs rest.",
        screen: "telephony",
        alt: "Vartilo Hardware and SIMs screen listing gateway sites, three SIMs with signal strength, and the daily cap policy",
        lifts: [
          [856, 298, 555, 88],
          [856, 397, 555, 88],
        ],
        hotspots: [
          { box: [242, 263, 555, 180], title: "Office gateways", text: "Each site sends a heartbeat. Here Mumbai is online and Bengaluru is degraded, with a hardware ticket one click away." },
          { box: [856, 298, 555, 88], title: "A healthy SIM", text: "Carrier, port, signal strength and calls used today: 64 of 120 on this Airtel line." },
          { box: [856, 397, 555, 88], title: "A SIM on cooldown", text: "This Jio line reached 118 of 120 calls, so it is resting while other lines carry on." },
          { box: [242, 668, 555, 130], title: "Your calling rules", text: "Set the daily cap per SIM, the cooldown in minutes, and the hours when calls are allowed." },
          { box: [856, 668, 555, 148], title: "Holiday calendar", text: "Add a holiday once. Outbound calls are blocked on that day." },
        ],
      },
    ],
  },
  {
    n: "02",
    short: "Lead Intake",
    title: "Bring every lead in. No code.",
    story:
      "Start with an Excel or CSV file, or connect the CRM and ad platforms you already use. Then shape the lead record around your business.",
    accent: "#B6CAEB",
    shape: "crescent",
    shots: [
      {
        id: "integrations",
        tab: "Integration Hub",
        title: "Pull leads in, or let them arrive",
        text: "REST and GraphQL connectors for Meta Lead Ads, Salesforce, HubSpot, Zoho, IndiaMART and custom ERPs. Map fields, preview before and after, and roll back in one click.",
        screen: "integrations",
        alt: "Vartilo API clients and webhooks screen with active Meta Lead Ads and Salesforce connectors",
        lifts: [
          [242, 438, 382, 105],
          [1028, 438, 382, 105],
        ],
        hotspots: [
          { box: [242, 438, 1168, 105], title: "Active connectors", text: "Meta Lead Ads and Salesforce are pulling leads. Meta Instant Forms is pushing them in. Edit, pause or run each one here." },
          { box: [223, 329, 698, 31], title: "Connector workspace", text: "Build pull connectors, receive signed webhooks, and review every sync run with its rollback." },
          { box: [833, 219, 291, 89], title: "Sync health", text: "See how many records synced and whether they all landed." },
          { box: [242, 660, 555, 215], title: "Scoped API keys", text: "Give each outside system its own key with only the access it needs. Rotate or revoke it at any time." },
          { box: [869, 760, 520, 85], title: "Outgoing events", text: "Choose which events Vartilo sends to your other tools, such as a new lead or a finished call." },
        ],
      },
      {
        id: "fields",
        tab: "Field Designer",
        title: "Your fields on every caller screen",
        text: "Pick from 12 field types or start with an industry pack. Change a field once and it updates the lead table, call screen, imports and API mapping.",
        screen: "fields",
        alt: "Vartilo Lead Field Designer with schema version, governance presets and an add field form",
        lifts: [
          [238, 457, 387, 124],
          [229, 345, 795, 30],
        ],
        hotspots: [
          { box: [223, 219, 291, 99], title: "Versioned schema", text: "Every change creates a new version, so the whole workspace stays on the same set of fields." },
          { box: [229, 345, 795, 30], title: "Four working views", text: "Edit fields, apply an industry pack, test the live form, or read the JSON Schema." },
          { box: [238, 457, 1177, 124], title: "Ready-made access rules", text: "Mask personal details, split renewal teams, or simplify the call screen with one preset." },
          { box: [242, 692, 452, 125], title: "Add a field", text: "Name it, choose its type and section, and it is ready for callers." },
          { box: [753, 754, 657, 100], title: "Field controls", text: "Reorder, duplicate, retire, or decide who can see each field." },
        ],
      },
    ],
  },
  {
    n: "03",
    short: "Caller Cockpit",
    title: "One calm screen for the whole call.",
    story:
      "The queue, the phone, the script, the message and the reminder all sit together. A caller never has to go looking for the next step.",
    accent: "#F5B8DB",
    shape: "heart",
    shots: [
      {
        id: "overview",
        tab: "Today",
        title: "The day, already in order",
        text: "Overdue follow-ups sit on top. Callers see their queue, today's timeline and the selected lead without changing screens.",
        screen: "overview",
        alt: "Vartilo caller overview with calls placed, connected rate, a lead queue and today's timeline",
        lifts: [
          [629, 178, 393, 175],
          [1057, 348, 354, 83],
        ],
        hotspots: [
          { box: [223, 178, 799, 366], title: "Daily numbers", text: "Calls placed, connected rate, follow-ups due and average handle time for this caller." },
          { box: [223, 598, 460, 302], title: "Live queue", text: "Who to call next, why, and by when." },
          { box: [697, 561, 325, 339], title: "Selected lead", text: "The last note, the assigned SIM and the call button in one card. The number stays masked." },
          { box: [1040, 294, 389, 430], title: "Today's timeline", text: "Callbacks, demos and campaign windows in time order." },
        ],
      },
      {
        id: "leads",
        tab: "Leads",
        title: "Find the right lead fast",
        text: "Filter by stage, priority, owner or any field you created. Duplicate detection helps two reps avoid chasing the same person.",
        screen: "leads",
        alt: "Vartilo leads directory with pipeline totals, filters, custom columns and call buttons",
        lifts: [
          [528, 219, 291, 120],
          [242, 709, 1168, 50],
        ],
        hotspots: [
          { box: [223, 219, 1206, 120], title: "Pipeline at a glance", text: "Total leads, the priority queue, interested and won, and anything not yet assigned." },
          { box: [242, 406, 483, 23], title: "Stage chips", text: "Jump to new, contacted, interested, converted or DND leads." },
          { box: [254, 588, 795, 25], title: "Your own columns", text: "Fields from the Field Designer can be switched on as table columns." },
          { box: [242, 709, 1168, 50], title: "Call from the row", text: "Open the lead by name, or call straight from the list." },
        ],
      },
      {
        id: "softphone",
        tab: "Softphone",
        title: "Click to call, right in the browser",
        text: "The call, script and lead details share one screen. Notes carry into wrap-up, and the call result is saved safely even if the internet drops.",
        screen: "softphone",
        alt: "Vartilo browser softphone during a live call, beside lead details, a script cue and call notes",
        lifts: [
          [47, 788, 754, 66],
          [870, 162, 530, 268],
        ],
        hotspots: [
          { box: [47, 788, 754, 66], title: "Call controls", text: "Mute, hold, switch audio, use the keypad, flag a moment or hang up." },
          { box: [173, 509, 502, 24], title: "The line in use", text: "This call is leaving through SIM-01 at the office, using the caller's own headset." },
          { box: [210, 116, 149, 23], title: "Encrypted call audio", text: "Browser audio is protected with SRTP and DTLS." },
          { box: [870, 162, 530, 268], title: "Lead context", text: "Company, stage, deal value and your custom fields stay in view." },
          { box: [870, 443, 530, 86], title: "Script cue", text: "The consent line appears at the moment it is needed." },
          { box: [870, 602, 530, 258], title: "Live notes", text: "Type during the call. The notes move into wrap-up on their own." },
        ],
      },
      {
        id: "auto-dialer",
        tab: "Auto-Dialer",
        title: "Steady calling, with guardrails",
        text: "Preview each lead with a short countdown, or run a progressive session. Vartilo checks DND, calling hours and SIM limits first.",
        screen: "auto-dialer",
        alt: "Vartilo Auto-Dial Session Runner with session progress, preview countdown and the next leads in queue",
        lifts: [
          [223, 269, 291, 106],
          [958, 476, 449, 117],
        ],
        hotspots: [
          { box: [223, 269, 291, 106], title: "Session progress", text: "How many leads are done and how many are left." },
          { box: [710, 442, 189, 36], title: "Two dialing modes", text: "Preview gives the caller a moment to read. Progressive moves to the next call when they are free." },
          { box: [576, 520, 173, 28], title: "Preview countdown", text: "Choose 3, 5, 10 or 15 seconds before the call starts." },
          { box: [261, 709, 620, 29], title: "Redial warning", text: "Someone called this lead 8 minutes ago, so the caller is asked to confirm." },
          { box: [958, 476, 449, 342], title: "Up next", text: "Pick a lead from the queue or skip it." },
        ],
      },
    ],
  },
  {
    n: "04",
    short: "Live Supervision",
    title: "Coach the call while it happens.",
    story:
      "See who is free, who is talking and who needs help. Step in at the right level, before the deal is lost.",
    accent: "#F5D867",
    shape: "star",
    shots: [
      {
        id: "team-board",
        tab: "Team Board",
        title: "Listen, whisper or barge",
        text: "Listen quietly. Whisper so only your rep hears you. Barge to join the customer conversation. Every use is recorded in the audit trail.",
        screen: "team-board",
        alt: "Vartilo Realtime Team Board showing a rep on a call with Listen, Whisper and Barge buttons",
        lifts: [
          [242, 620, 759, 129],
          [699, 635, 287, 36],
        ],
        hotspots: [
          { box: [699, 635, 287, 36], title: "Listen, Whisper, Barge", text: "Three levels of help on a live call, from silent listening to joining in." },
          { box: [242, 620, 759, 129], title: "Rep card", text: "Status, call quality, today's calls and the customer they are speaking with." },
          { box: [223, 361, 1206, 52], title: "Availability", text: "Available, wrap-up, break or offline, with a reason for every break." },
          { box: [1060, 547, 350, 54], title: "Floor alerts", text: "Things that need a leader's decision appear here." },
          { box: [1060, 718, 350, 144], title: "Lead handoffs", text: "Approve or reject a lead moving from one rep to another." },
        ],
      },
      {
        id: "reports",
        tab: "Reports",
        title: "Five charts and a plain question",
        text: "Track calls, campaigns, funnels, team quality and breaks. Ask your data a question, build your own report, or schedule an export.",
        screen: "reports",
        alt: "Vartilo reports screen with alerts, total calls, conversions, voice quality and four chart cards",
        lifts: [
          [223, 494, 294, 86],
          [427, 665, 190, 118],
        ],
        hotspots: [
          { box: [238, 282, 548, 24], title: "Pick a period", text: "Look at today, the last 7 or 30 days, or compare with the period before." },
          { box: [238, 398, 1176, 67], title: "Ask your data", text: "Type a question such as who has the highest connect rate." },
          { box: [223, 494, 1206, 85], title: "What needs attention", text: "SIM limits, ticket deadlines, breaks and pending follow-ups, each with a direct link." },
          { box: [223, 601, 1087, 31], title: "Report sections", text: "Open the custom report builder or set up scheduled exports from here." },
          { box: [223, 665, 1206, 118], title: "Key results", text: "Calls, conversions, voice quality, breaks, support and SIM use." },
        ],
      },
    ],
  },
  {
    n: "05",
    short: "Meetings & AI",
    title: "Meet, sketch and ask. Same place.",
    story:
      "Run the daily sales huddle, plan on a shared board, and ask which callbacks are overdue without leaving Vartilo.",
    accent: "#B6CAEB",
    shape: "blob",
    shots: [
      {
        id: "meeting-room",
        tab: "Meetings",
        title: "Your sales huddle, built in",
        text: "The host admits or denies each guest. Share your screen to compare sales with targets, run a poll, and agree in chat.",
        screen: "meeting-room",
        alt: "Vartilo group meeting with two participants and an Admit or Deny prompt for a waiting guest",
        lifts: [
          [526, 61, 388, 52],
          [528, 853, 346, 36],
        ],
        hotspots: [
          { box: [526, 61, 388, 52], title: "Meeting lobby", text: "Guests wait until the host admits them." },
          { box: [1098, 9, 235, 31], title: "Layouts", text: "Switch between grid, spotlight and sidebar views." },
          { box: [528, 853, 346, 36], title: "Meeting tools", text: "Captions, reactions, raised hands, screen share, recording and host controls." },
          { box: [1265, 853, 161, 36], title: "People, chat and polls", text: "Open the side panels without leaving the call." },
        ],
      },
      {
        id: "whiteboard",
        tab: "Whiteboard",
        title: "Decide who does what, together",
        text: "Draw, add sticky notes and use a template on one shared canvas. Export the board when the plan is clear.",
        screen: "whiteboard",
        alt: "Vartilo collaborative whiteboard inside a meeting with two sticky notes",
        lifts: [
          [48, 181, 353, 29],
          [33, 116, 1132, 41],
        ],
        hotspots: [
          { box: [33, 116, 700, 41], title: "Drawing tools", text: "Pens, arrows, shapes and text in seven colours." },
          { box: [48, 181, 353, 29], title: "Sticky notes", text: "Pin a decision where everyone can see and move it." },
          { box: [33, 770, 909, 28], title: "Add a note", text: "Pick a colour, type, and place it on the board." },
          { box: [762, 127, 393, 21], title: "Templates and export", text: "Start from a layout, zoom in, and save the finished board." },
        ],
      },
      {
        id: "copilot",
        tab: "Vartilo AI",
        title: "Ask what to do next",
        text: "Try \"Prioritize overdue follow-ups\" and get names, times and a next step. Admins decide who can use the assistant.",
        screen: "copilot",
        alt: "Vartilo shift assistant open over the phonebook, listing three priority callbacks",
        lifts: [[1024, 335, 394, 486]],
        hotspots: [
          { box: [1068, 505, 336, 163], title: "A useful answer", text: "Three priority callbacks, who they are and when they are due, with buttons to act on it." },
          { box: [1039, 700, 300, 24], title: "Suggested questions", text: "Start with a common question if you are not sure what to ask." },
          { box: [1039, 732, 364, 77], title: "Ask in your own words", text: "Type a question about your shift, leads or team." },
          { box: [833, 215, 291, 119], title: "DND count", text: "The phonebook behind the assistant shows numbers that cannot be dialed." },
          { box: [242, 474, 658, 57], title: "Phonebook", text: "Star a contact, copy the number, call, or block it." },
        ],
      },
    ],
  },
  {
    n: "06",
    short: "Governance & Mobile",
    title: "Control for ten reps or many companies.",
    story:
      "Decide who sees what, keep a record of every change, and give the team an app that works away from the desk.",
    accent: "#F5D867",
    shape: "cross",
    shots: [
      {
        id: "governance",
        tab: "Governance",
        title: "Clear roles, clear records",
        text: "Build your team structure, set access rules, and review an audit trail that cannot be edited.",
        plane: "governance",
      },
      {
        id: "themes",
        tab: "Theme Studio",
        title: "16 themes for your workspace",
        text: "Pick a swatch to preview it on the small workspace card.",
        plane: "themes",
      },
      {
        id: "mobile",
        tab: "iOS & Android",
        title: "The same number in your pocket",
        text: "Calls ring in the background, the app unlocks with your face or fingerprint, and work done offline waits safely to sync.",
        plane: "mobile",
      },
    ],
  },
];

export const flatShots = chapters.flatMap((c, chapter) =>
  c.shots.map((shot, i) => ({ ...shot, chapter, first: i === 0 })),
);
export const chapterStart = chapters.map((_, i) => flatShots.findIndex((s) => s.chapter === i));

export const governance = [
  { name: "Hierarchy Builder", text: "Drag people and teams into place." },
  { name: "Roles & Policies", text: "Set who can view, call, edit or export." },
  { name: "Audit Trail", text: "A permanent record of sensitive actions." },
  { name: "Device Sessions", text: "See where people are signed in." },
  { name: "Support Desk", text: "Tickets linked to the call they came from." },
  { name: "GST Billing", text: "Plan usage and tax invoices together." },
];

// Six of the sixteen. Warm Editorial matches the product; other accents are indicative.
export const themes = [
  { name: "Warm Editorial", bg: "#FAF3E8", side: "#141414", a: "#F5B8DB", b: "#F5D867" },
  { name: "Coastal Nordic", bg: "#EEF3F6", side: "#1F3440", a: "#9CC3D5", b: "#E3D3B4" },
  { name: "Botanical Sage", bg: "#F1F4EA", side: "#26352A", a: "#A9BF8F", b: "#E6D9A8" },
  { name: "Aurora Borealis", bg: "#ECF5F3", side: "#14283A", a: "#8FD9C4", b: "#B9C8EE" },
  { name: "Amber Espresso", bg: "#F7EFE4", side: "#2E1F17", a: "#E9B45E", b: "#D9A58B" },
  { name: "Cobalt Studio", bg: "#EFF2FB", side: "#16224A", a: "#8FA8F0", b: "#F2C879" },
];

export const mobileFacts = [
  { name: "Rings in the background", text: "CallKit on iOS and ConnectionService on Android." },
  { name: "Biometric unlock", text: "Open the app with your face or fingerprint." },
  { name: "Offline outbox", text: "Unsent work is stored in an encrypted SQLCipher database." },
  { name: "One-thumb dock", text: "Main actions stay in a dark dock at the bottom." },
];

export const facts = [
  "Office GSM Gateway",
  "Zero SIM Swaps",
  "WebRTC Browser Softphone",
  "Listen / Whisper / Barge",
  "9-Stage Universal API Hub",
  "12-Type Dynamic Field Designer",
  "Offline-Safe Dispositions",
  "Built-in Meetings & Whiteboard",
  "Vartilo AI Copilot",
  "16 Live Workspace Themes",
  "iOS & Android App",
];

export const filmChapters: [number, string, string][] = [
  [0, "0:00", "The SIM Problem"],
  [17.52, "0:17", "Office GSM Gateway"],
  [34.38, "0:34", "Excel & API Leads"],
  [50.42, "0:50", "Click-to-Call & SMS"],
  [63.97, "1:03", "Listen / Whisper / Barge"],
  [84.53, "1:24", "Meetings & Whiteboard"],
  [101.16, "1:41", "Vartilo AI"],
];

export const moduleGroups = ["Calling", "Leads", "Coaching", "Teamwork", "Control"] as const;
export const modules: { name: string; text: string; group: (typeof moduleGroups)[number]; screen?: string }[] = [
  { name: "GSM gateway & SIMs", text: "Ports, signal, caps, pacing and cooldowns.", group: "Calling", screen: "telephony" },
  { name: "Browser softphone", text: "Click to call through your office SIM.", group: "Calling", screen: "softphone" },
  { name: "Auto-dialer", text: "Preview and progressive calling sessions.", group: "Calling", screen: "auto-dialer" },
  { name: "Call dispositions", text: "Required call results, saved even when offline.", group: "Calling" },
  { name: "Two-way SMS", text: "Templates, emoji and replies in one thread.", group: "Calling" },
  { name: "Phonebook & DND", text: "Blocked numbers cannot be dialed.", group: "Calling", screen: "copilot" },
  { name: "Lead directory", text: "Filters, stages, priority and duplicate checks.", group: "Leads", screen: "leads" },
  { name: "Excel & CSV import", text: "Match columns, test the file, import, or undo it.", group: "Leads" },
  { name: "Integration hub", text: "Pull connectors, webhooks and rollback.", group: "Leads", screen: "integrations" },
  { name: "Field designer", text: "12 field types and industry packs.", group: "Leads", screen: "fields" },
  { name: "Follow-up calendar", text: "Callbacks and reminders with their notes.", group: "Leads" },
  { name: "Team board", text: "Live status with Listen, Whisper and Barge.", group: "Coaching", screen: "team-board" },
  { name: "Recordings & QA", text: "Stereo playback, scoring and daily targets.", group: "Coaching" },
  { name: "Reports", text: "Five charts, custom reports and exports.", group: "Coaching", screen: "reports" },
  { name: "Break control", text: "Planned breaks with a reason and timer.", group: "Coaching" },
  { name: "Video meetings", text: "Lobby, screen share, polls and chat.", group: "Teamwork", screen: "meeting-room" },
  { name: "Whiteboard", text: "Draw and pin notes during a meeting.", group: "Teamwork", screen: "whiteboard" },
  { name: "Vartilo AI", text: "Ask about callbacks, leads and your shift.", group: "Teamwork", screen: "copilot" },
  { name: "Support desk", text: "Call-linked tickets with response timers.", group: "Teamwork" },
  { name: "Hierarchy builder", text: "Teams and reporting lines by drag and drop.", group: "Control" },
  { name: "Roles & policies", text: "Access rules for every role and field.", group: "Control" },
  { name: "Audit trail", text: "A record that cannot be edited.", group: "Control" },
  { name: "Active sessions", text: "Every signed-in device in one list.", group: "Control" },
  { name: "Billing & plan", text: "Usage and GST invoices.", group: "Control" },
];

export const roles: {
  name: string;
  line: string;
  points: string[];
  color: string;
  shape: ShapeName;
  screen?: string;
}[] = [
  {
    name: "Caller",
    line: "Know who to call, and have everything ready when they answer.",
    points: ["Priority work queue", "Browser softphone", "Offline call results", "SMS and follow-ups"],
    color: "#F5B8DB",
    shape: "heart",
    screen: "softphone",
  },
  {
    name: "Team Leader",
    line: "See your whole team live and help before a call goes wrong.",
    points: ["Live board for your team", "Listen, Whisper, Barge", "Lead handoff approvals", "Call quality scoring"],
    color: "#9AAB63",
    shape: "triangle",
    screen: "team-board",
  },
  {
    name: "Org Admin",
    line: "Set up the lines, the fields and the rules without a developer.",
    points: ["Dynamic lead fields", "Access policies", "Excel and API intake", "SIM limits and pacing"],
    color: "#B6CAEB",
    shape: "star",
    screen: "fields",
  },
  {
    name: "Support Desk",
    line: "Start with the call behind the ticket, then call back in one click.",
    points: ["Call-linked tickets", "Response time limits", "Click-to-call resolution", "Guide Hub"],
    color: "#F5B8DB",
    shape: "blob",
  },
];

export const faqs: [string, string][] = [
  [
    "What do we need in the office?",
    "A GSM gateway with your company SIMs in it, and an internet connection. The screens on this page show Dinstar and GoIP gateways. Your team calls through that gateway from a browser or the mobile app, so the SIMs never travel.",
  ],
  [
    "How do SIM pacing and cooldowns work?",
    "You set a daily call cap, hourly pacing and a cooldown time. When a SIM nears its limit it rests, and calls can move to a shared pool of healthy lines. These limits help you manage SIM use. Your carrier's own terms still apply.",
  ],
  [
    "What happens to a call result if the internet drops?",
    "The result and notes are held on the device and sent when the connection returns. The browser uses IndexedDB. The mobile app uses an encrypted SQLCipher database. A live call still needs a connection.",
  ],
  [
    "How does Vartilo handle DND and calling hours?",
    "Numbers on your DND list are blocked before dialing. Calls are also held outside your calling window and on the holidays you add. Your company stays responsible for consent and for the rules that apply to your campaigns.",
  ],
  [
    "Where is our data stored, and is it encrypted?",
    "Browser call audio is protected with SRTP and DTLS, and offline data in the mobile app is encrypted. Ask us to confirm the hosting region and storage details for your workspace before you move any data.",
  ],
  [
    "What does it cost, and can we move from our current CRM?",
    "Price depends on your team size and plan, so we share it during a walkthrough. You can bring leads by Excel, CSV or API. Each import is checked before it runs and can be undone as a whole.",
  ],
];
