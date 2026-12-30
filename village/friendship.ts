import { pupils } from "./rounds";
import type { Save } from "./save";
import type { Card } from "./school";

export type Pupil = (typeof pupils)[number];
export const patterns = {
  nayab: [
    "Pomegranate",
    "I folded the red paper twice. Can you find the meaning of the word on my tag?",
    "Look for my red lantern on the left. I can see it all the way from the path.",
  ],
  sara: [
    "Honey",
    "Hold this corner while I tie the string. Which meaning goes with my tag?",
    "The little gold tassel moves whenever the wind blows. See it?",
  ],
  omar: [
    "River",
    "I chose blue for the lake. Help me read this tag before we hang it up.",
    "The blue one is right in the middle. I lined it up with the star in the tiles.",
  ],
  afiya: [
    "Apricot",
    "I saved some orange paper from our kite. What does this tag mean?",
    "We used every scrap of paper. Even the tiny pieces went into the fringe.",
  ],
  sanaa: [
    "Mint",
    "I cut these green panels to match the leaves. What does the word on this one mean?",
    "Mine is on the right. Come back when the market closes to see it shine.",
  ],
} as const;

export function validFriends(p: Save) {
  const f = p.friends;
  return (
    f === undefined ||
    (!!p.kite &&
      Array.isArray(f) &&
      f.length > 0 &&
      f.length <= pupils.length &&
      new Set(f).size === f.length &&
      f.every((id) => pupils.includes(id)))
  );
}

export function lanternTask(p: Save, id: Pupil, cards: Card[]) {
  const available = () =>
    p.kite &&
    !p.visit &&
    !p.education.activeChallenge &&
    !p.friends?.includes(id) &&
    p.minutes % 1440 >= 480 &&
    p.minutes % 1440 < 960;
  if (!available() || cards.length < 5) return;
  const i = pupils.indexOf(id);
  const target = cards[i];
  const choices = [
    target,
    cards[(i + 1) % cards.length],
    cards[(i + 3) % cards.length],
  ];
  for (let j = choices.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [choices[j], choices[k]] = [choices[k], choices[j]];
  }
  return {
    target,
    choices,
    choose(c: Card) {
      if (!available() || c !== target) return false;
      (p.friends ??= []).push(id);
      return true;
    },
  };
}
