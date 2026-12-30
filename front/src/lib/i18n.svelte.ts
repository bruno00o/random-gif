const NBSP = "\u00a0";

export type Lang = "fr" | "en";

type Command = { name: string; text: string };

const fr = {
  switchLang: "English",
  title: ["Tape un mot.", "Le hasard répond."],
  intro:
    "random-gif est un bot Discord. Donne-lui un mot, il poste un GIF qui va avec. Sans mot, il en tire un au sort.",
  install: "Ajouter à Discord",
  installHint: "Sur un serveur, en message privé ou juste sur ton compte.",
  game: {
    question: `Quel mot a donné ce GIF${NBSP}?`,
    alt: "GIF à deviner",
    letters: (count: number) => `${count}${NBSP}lettres`,
    startsWith: (start: string, count: number) =>
      `Le mot commence par «${NBSP}${start}${NBSP}» et compte ${count}${NBSP}lettres.`,
    answer: "Ta réponse",
    guess: "Deviner",
    hint: "Indice",
    reroll: "Relancer",
    wrong: "Ce n’est pas le bon mot. Réessaie.",
    won: (word: string) => `Trouvé${NBSP}: c’était bien «${NBSP}${word}${NBSP}».`,
    lost: (word: string) => `Le mot était «${NBSP}${word}${NBSP}».`,
    failed: "Ce GIF ne se charge pas. Relance pour en voir un autre.",
    credit: "Powered by KLIPY",
  },
  send: {
    title: "Envoie un GIF",
    commands: [
      {
        name: "/random-gif",
        text: "Poste un GIF au hasard, avec ou sans mot. Le bouton Relancer en cherche un autre pour le même mot.",
      },
      {
        name: "Révéler le mot",
        text: "Clic droit sur le message, puis Applications. Le bot te dit quel mot a donné le GIF, si la personne qui l’a cherché l’autorise.",
      },
    ] as Command[],
  },
  play: {
    title: "Fais deviner le mot",
    commands: [
      {
        name: "/guess play",
        text: "Poste un GIF dont tout le monde cherche le mot, en anglais. Trois points sans indice, puis un de moins par indice, jusqu’à un seul.",
      },
      { name: "/guess leaderboard", text: "Affiche les meilleurs scores du serveur." },
    ] as Command[],
  },
  data: {
    title: "Ton historique est privé",
    text: "Personne d’autre ne le voit, sauf si tu le décides. Chaque GIF en disparaît au bout d’un an.",
    commands: [
      { name: "/history", text: "Tes dix derniers GIF et leurs mots." },
      { name: "/stats", text: "Tes totaux et ton mot le plus cherché." },
      { name: "/privacy", text: "Rend ton historique public, ou de nouveau privé." },
      { name: "/forget-me", text: "Efface tout ce que le bot sait de toi, scores compris." },
    ] as Command[],
  },
  links: { api: "Documentation de l’API", source: "Code source" },
};

export type Messages = typeof fr;

const en: Messages = {
  switchLang: "Français",
  title: ["Type a word.", "Chance answers."],
  intro:
    "random-gif is a Discord bot. Give it a word and it posts a GIF to match. Without a word, it draws one at random.",
  install: "Add to Discord",
  installHint: "On a server, in direct messages or just on your account.",
  game: {
    question: "Which word gave this GIF?",
    alt: "GIF to guess",
    letters: (count) => `${count} letters`,
    startsWith: (start, count) => `The word starts with “${start}” and has ${count} letters.`,
    answer: "Your answer",
    guess: "Guess",
    hint: "Hint",
    reroll: "Reroll",
    wrong: "That is not the word. Try again.",
    won: (word) => `You found it: the word was “${word}”.`,
    lost: (word) => `The word was “${word}”.`,
    failed: "This GIF does not load. Reroll to see another one.",
    credit: "Powered by KLIPY",
  },
  send: {
    title: "Send a GIF",
    commands: [
      {
        name: "/random-gif",
        text: "Posts a random GIF, with or without a word. The Reroll button finds another one for the same word.",
      },
      {
        name: "Reveal word",
        text: "Right-click the message, then Apps. The bot tells you which word gave the GIF, if the person who searched allows it.",
      },
    ],
  },
  play: {
    title: "Make them guess",
    commands: [
      {
        name: "/guess play",
        text: "Posts a GIF and lets everyone look for its word. Three points without a hint, then one less per hint, down to one.",
      },
      { name: "/guess leaderboard", text: "Shows the best scores of the server." },
    ],
  },
  data: {
    title: "Your history is private",
    text: "Nobody else sees it unless you decide so. Each GIF leaves it after a year.",
    commands: [
      { name: "/history", text: "Your last ten GIFs and their words." },
      { name: "/stats", text: "Your totals and your most searched word." },
      { name: "/privacy", text: "Makes your history public, or private again." },
      { name: "/forget-me", text: "Deletes everything the bot knows about you, scores included." },
    ],
  },
  links: { api: "API documentation", source: "Source code" },
};

const messages: Record<Lang, Messages> = { fr, en };

let current = $state<Lang>(navigator.language.startsWith("fr") ? "fr" : "en");

export const locale = {
  get lang() {
    return current;
  },
  get t() {
    return messages[current];
  },
  toggle() {
    current = current === "fr" ? "en" : "fr";
  },
};
