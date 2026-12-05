// Blanks are written as {label}; each one becomes a text input in the game.
export type MadLibTemplate = {
  title: string,
  story: string,
};

export const MAD_LIB_TEMPLATES: MadLibTemplate[] = [
  {
    title: "The Waiting Room",
    story:
      "Today I went to the {place} with my {relative}. We waited for a very " +
      "{adjective} hour. To pass the time we played {game} and ate a whole " +
      "{food}. When they finally called my name, I {verb} all the way to the " +
      "door and shouted, \"{exclamation}!\"",
  },
  {
    title: "A Day at the Zoo",
    story:
      "At the zoo, a {adjective} {animal} stole my {noun} and ran toward the " +
      "{place}. I chased it while {verb_ing}, and everyone cheered " +
      "\"{exclamation}!\" In the end we shared a {food} and became best friends.",
  },
  {
    title: "Super Hero Origin",
    story:
      "One {adjective} morning, a {noun} fell on my head and gave me the power to " +
      "{verb} like a {animal}. Now I save the city of {place} every {day}, " +
      "wearing a cape made of {food}.",
  },
];

export type MadLibPart = { text: string } | { blank: string };

// Splits a story into literal text and blanks.
export function parseStory(story: string): MadLibPart[] {
  return story
    .split(/(\{[^}]+\})/)
    .filter((piece) => piece !== "")
    .map((piece) =>
      piece.startsWith("{") ? { blank: piece.slice(1, -1) } : { text: piece }
    );
}

export const blankLabel = (blank: string) => blank.replace(/_/g, " ");
