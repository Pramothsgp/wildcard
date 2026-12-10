// What each game calls things, so every page speaks in its own voice. Client-safe.
import type { GameKind } from "./party-meta.ts";

type Copy = {
  /** Tailwind gradient and ring for the game's cards and hero. */
  look: string;
  tagline: string;
  /** "How it plays" in three steps. */
  steps: [string, string][];
  startTitle: string;
  startHint: string;
  create: string;
  practice: (bots: number) => string;
  publicLabel: string;
  joinTitle: string;
  join: string;
  openTitle: string;
  openEmpty: string;
  openJoin: string;
  /** What the people at a table are called. */
  players: string;
  defaultName: (user: string) => string;
  shareHint: string;
  waiting: string;
  start: string;
  addBot: string;
  needMore: (n: number) => string;
  ready: string;
  topTitle: string;
  boardEmpty: string;
  firstGame: string;
};

export const COPY: Record<GameKind, Copy> = {
  wildcard: {
    look: "from-emerald-700/60 via-emerald-900/40 to-amber-700/30 ring-amber-300/40",
    tagline: "Match, stack, flip and race to an empty hand.",
    steps: [
      ["Match", "Play a card that matches the colour or number on the pile."],
      ["Strike", "Skips, reverses and draw cards turn the table on its head."],
      ["Shout", "Down to one card? Hit WILDCARD! before someone catches you."],
    ],
    startTitle: "Deal a new table",
    startHint: "Pick a mode. You can tweak every house rule once you sit down.",
    create: "Deal the cards",
    practice: (n) => `Warm up vs ${n} bots`,
    publicLabel: "List the table publicly so anyone can sit down",
    joinTitle: "Got a table code?",
    join: "Take a seat",
    openTitle: "Tables dealing now",
    openEmpty: "No tables are dealing right now. Deal one and the seats fill fast.",
    openJoin: "Sit down",
    players: "Players",
    defaultName: (u) => `${u}'s table`,
    shareHint: "Send the code or link and your friends can sit down.",
    waiting: "The host is shuffling. Cards out soon!",
    start: "Deal the cards",
    addBot: "Add a bot",
    needMore: (n) => `Need ${n} more to deal. Invite a friend or add a bot.`,
    ready: "Everyone's seated. Deal when ready!",
    topTitle: "Top card sharks",
    boardEmpty: "Nobody has scored yet. Win a round and the top spot is yours.",
    firstGame: "Your first hand is one click away.",
  },
  imposter: {
    look: "from-fuchsia-700/50 via-violet-950/60 to-black ring-fuchsia-400/40",
    tagline: "One word. One faker. Can you spot them before they blend in?",
    steps: [
      ["Get the word", "Everyone sees the secret word, except the imposter."],
      ["Drop a clue", "Take turns giving a short clue. Not too obvious, not too vague."],
      ["Point the finger", "Vote out the faker. Caught imposters get one guess to steal the win."],
    ],
    startTitle: "Host an interrogation",
    startHint: "Pick the word pack and timers once the room is open.",
    create: "Open the room",
    practice: (n) => `Practise with ${n} bot suspects`,
    publicLabel: "List the room publicly so anyone can walk in",
    joinTitle: "Got a room code?",
    join: "Walk in",
    openTitle: "Rooms looking for suspects",
    openEmpty: "No rooms are open right now. Open one and play detective.",
    openJoin: "Walk in",
    players: "Suspects",
    defaultName: (u) => `${u}'s interrogation`,
    shareHint: "Send the code to your friends. The more suspects, the better the bluffing.",
    waiting: "The host is setting up the interrogation. Get your poker face ready.",
    start: "Start the interrogation",
    addBot: "Add a bot suspect",
    needMore: (n) => `Need ${n} more suspect${n > 1 ? "s" : ""}. Invite a friend or add a bot.`,
    ready: "Enough suspects. Lock the doors when you're ready!",
    topTitle: "Sharpest detectives",
    boardEmpty: "No one has cracked a case yet. Be the first detective on the board.",
    firstGame: "Your first case is waiting.",
  },
  village: {
    look: "from-indigo-800/60 via-slate-950/70 to-orange-800/30 ring-indigo-300/40",
    tagline: "Night falls. The wolves hunt. Can the village find them in time?",
    steps: [
      ["Get a role", "Wolf, seer, healer or villager. Keep it secret."],
      ["Survive the night", "Wolves strike, the seer looks, the healer protects."],
      ["Vote by day", "Talk it out and send a suspect away. Find every wolf to win."],
    ],
    startTitle: "Gather a village",
    startHint: "Set the number of rounds and timers once your village is open.",
    create: "Found the village",
    practice: (n) => `Rehearse with ${n} bot villagers`,
    publicLabel: "List the village publicly so travellers can move in",
    joinTitle: "Got a village code?",
    join: "Move in",
    openTitle: "Villages gathering now",
    openEmpty: "No villages are gathering yet. Found one and call your friends.",
    openJoin: "Move in",
    players: "Villagers",
    defaultName: (u) => `${u}'s village`,
    shareHint: "Send the code to your friends. Bigger villages hide more wolves.",
    waiting: "The elder is about to call nightfall. Keep your wits about you.",
    start: "Let night fall",
    addBot: "Add a bot villager",
    needMore: (n) => `Need ${n} more villager${n > 1 ? "s" : ""}. Invite a friend or add a bot.`,
    ready: "The village is ready. Let night fall when you are!",
    topTitle: "Village legends",
    boardEmpty: "No legends yet. Survive a round and your name goes up first.",
    firstGame: "Your first night in the village awaits.",
  },
  draw: {
    look: "from-sky-600/50 via-teal-900/60 to-pink-700/40 ring-sky-300/40",
    tagline: "Stick figures welcome. Draw it, guess it, laugh about it.",
    steps: [
      ["Pick a word", "The drawer chooses one of three words to draw."],
      ["Draw it", "Classic: one artist draws. Team relay: teammates take turns on the same picture."],
      ["Guess it", "Type guesses fast. The quicker you get it, the more you score."],
    ],
    startTitle: "Open a studio",
    startHint: "Pick classic or team relay, the word pack and the drawing time once the studio is open.",
    create: "Open the studio",
    practice: (n) => `Doodle with ${n} bots`,
    publicLabel: "List the studio publicly so anyone can grab a pen",
    joinTitle: "Got a studio code?",
    join: "Grab a pen",
    openTitle: "Studios open now",
    openEmpty: "No studios are open right now. Open one and start sketching.",
    openJoin: "Grab a pen",
    players: "Artists",
    defaultName: (u) => `${u}'s studio`,
    shareHint: "Send the code to your friends. Team relay needs at least 4 for two teams.",
    waiting: "The host is sharpening the pencils. Warm up your drawing hand.",
    start: "Start drawing",
    addBot: "Add a bot artist",
    needMore: (n) => `Need ${n} more artist${n > 1 ? "s" : ""}. Invite a friend or add a bot.`,
    ready: "Enough artists. Pens up when you're ready!",
    topTitle: "Top artists",
    boardEmpty: "Nobody has scored yet. Guess fast and the top spot is yours.",
    firstGame: "Your first masterpiece is waiting.",
  },
  paranoia: {
    look: "from-teal-700/50 via-emerald-950/70 to-rose-900/40 ring-teal-300/40",
    tagline: "Everyone hears the answer. Only a coin decides if they hear the question.",
    steps: [
      ["Spin", "Take turns spinning the bottle. It picks who you get to ask."],
      ["Ask in secret", "Write a question only they can see. They answer for everyone to hear."],
      ["Toss the coin", "They call heads or tails. Call it wrong and the question is revealed."],
    ],
    startTitle: "Set the table",
    startHint: "Set how many spins everyone gets and the timers once the circle is open.",
    create: "Open the circle",
    practice: (n) => `Try it with ${n} bots`,
    publicLabel: "List the circle publicly so anyone can join",
    joinTitle: "Got a circle code?",
    join: "Join the circle",
    openTitle: "Circles spinning now",
    openEmpty: "No circles are open right now. Open one and spin first.",
    openJoin: "Join in",
    players: "Players",
    defaultName: (u) => `${u}'s circle`,
    shareHint: "Send the code to your friends. It is best with people who know each other.",
    waiting: "The host is about to put the bottle down. Think of a good question.",
    start: "Start spinning",
    addBot: "Add a bot",
    needMore: (n) => `Need ${n} more player${n > 1 ? "s" : ""}. Invite a friend or add a bot.`,
    ready: "Enough players. Spin when you're ready!",
    topTitle: "",
    boardEmpty: "",
    firstGame: "Your first spin is waiting.",
  },
  fuse: {
    look: "from-orange-600/60 via-red-950/70 to-zinc-900 ring-orange-300/40",
    tagline: "Think fast. Type faster. Don't be holding it when it blows.",
    steps: [
      ["Catch the bomb", "On your turn you get two or three letters, like TRA."],
      ["Find a word", "Type a real word that contains them to pass the bomb on."],
      ["Stay alive", "Nobody sees the fuse. Hold the bomb when it blows and you lose a life."],
    ],
    startTitle: "Light a fuse",
    startHint: "Set the lives, the rounds and the longest fuse once the room is open.",
    create: "Open the room",
    practice: (n) => `Spar with ${n} bots`,
    publicLabel: "List the room publicly so anyone can jump in",
    joinTitle: "Got a room code?",
    join: "Jump in",
    openTitle: "Rooms ticking now",
    openEmpty: "No rooms are ticking right now. Open one and light the first fuse.",
    openJoin: "Jump in",
    players: "Players",
    defaultName: (u) => `${u}'s bomb squad`,
    shareHint: "Send the code to your friends. More players means less time to think.",
    waiting: "The host is about to light the fuse. Warm up your fingers.",
    start: "Light the fuse",
    addBot: "Add a bot",
    needMore: (n) => `Need ${n} more player${n > 1 ? "s" : ""}. Invite a friend or add a bot.`,
    ready: "Enough players. Light it when you're ready!",
    topTitle: "Steadiest hands",
    boardEmpty: "Nobody has scored yet. Outlast the table and the top spot is yours.",
    firstGame: "Your first bomb is ticking.",
  },
};
