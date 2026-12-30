import type { Lang } from "./i18n.svelte";

export type Round = {
  url: string;
  word: Record<Lang, string>;
  accepted: string[];
  whole?: boolean;
};

const CDN = "https://static.klipy.com/ii";

const round = (path: string, fr: string, en: string, ...others: string[]): Round => ({
  url: `${CDN}/${path}.gif`,
  word: { fr, en },
  accepted: [fr, en, ...others],
});

export const rounds: Round[] = [
  round("4493325008d34b7bf8cd6813cd5c1619/98/0a/swVlDEPRnLWZ3DQR8C", "pingouin", "penguin", "manchot"),
  round("35ccce3d852f7995dd2da910f2abd795/7a/29/4Iw20CcA", "loutre", "otter"),
  round("35ccce3d852f7995dd2da910f2abd795/49/8c/LqSjKcSW", "hamster", "hamster"),
  round("4493325008d34b7bf8cd6813cd5c1619/7b/35/BCcliUILDjxerBpKk", "escargot", "snail"),
  { ...round("4493325008d34b7bf8cd6813cd5c1619/70/dc/aaN23kJnvhJVhuCvIvEy", "pizza", "pizza"), whole: true },
  { ...round("4493325008d34b7bf8cd6813cd5c1619/7c/3f/fy0lJC7dlVU1XpJcD", "volcan", "volcano"), whole: true },
  round("4e7bea9f7a3371424e6c16ebc93252fe/ac/5a/Zui0OK2zhOtbqufEM", "hérisson", "hedgehog"),
  round("d7aec6f6f171607374b2065c836f92f4/da/18/1dmkZDbN", "méduse", "jellyfish"),
  round("a15b48460c436e1e92c85ffc680932cc/41/f0/gucjwgvj", "pieuvre", "octopus", "poulpe"),
];

const normalize = (word: string): string =>
  word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export const isAnswer = ({ accepted }: Round, guess: string): boolean =>
  accepted.some((word) => normalize(word) === normalize(guess));

export const createDeck = (): (() => Round) => {
  let deck: Round[] = [];
  let last: Round | undefined;

  return () => {
    if (deck.length === 0) {
      deck = rounds.filter((candidate) => candidate !== last);
    }
    const [next] = deck.splice(Math.floor(Math.random() * deck.length), 1);
    last = next;
    return next;
  };
};
