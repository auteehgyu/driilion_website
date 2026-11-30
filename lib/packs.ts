export type Pack = {
  id: string;
  name: string;
  blurb: string;
  difficulty: 1 | 2 | 3;
  words: string[];
};

export const PACKS: Pack[] = [
  {
    id: "gems",
    name: "Gems & minerals",
    blurb: "Things you find when the drill hits something shiny.",
    difficulty: 2,
    words: ["amber", "pearl", "topaz", "flint", "slate", "chalk", "coral", "ivory", "prism", "jewel", "oxide", "metal"],
  },
  {
    id: "kitchen",
    name: "In the kitchen",
    blurb: "Everything that ends up on the table.",
    difficulty: 1,
    words: ["bread", "bacon", "pasta", "sauce", "salad", "toast", "honey", "lemon", "onion", "dough", "spice", "fudge"],
  },
  {
    id: "critters",
    name: "Critters",
    blurb: "Animals above and below ground.",
    difficulty: 1,
    words: ["otter", "moose", "llama", "zebra", "eagle", "raven", "robin", "shark", "whale", "tiger", "snake", "camel"],
  },
  {
    id: "weather",
    name: "Sky & weather",
    blurb: "What the surface crew complains about.",
    difficulty: 2,
    words: ["storm", "cloud", "frost", "sunny", "rainy", "blaze", "flood", "polar", "lunar", "solar", "comet", "orbit"],
  },
  {
    id: "music",
    name: "Music room",
    blurb: "Instruments, rhythms and the band.",
    difficulty: 3,
    words: ["piano", "flute", "viola", "chord", "choir", "tango", "waltz", "vocal", "opera", "organ", "album", "vinyl"],
  },
  {
    id: "dig",
    name: "Deep dig",
    blurb: "Tools and terrain of the underground. The hardest pack.",
    difficulty: 3,
    words: ["drill", "shaft", "spade", "ridge", "vault", "depth", "layer", "forge", "crate", "lodge", "gauge", "plumb"],
  },
];

export function getPack(id: string) {
  return PACKS.find((p) => p.id === id);
}
