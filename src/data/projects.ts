// Selected work shown on the home page. Content is a placeholder carried
// over from the old portfolio; swap in client projects as they ship.
export type Project = {
  title: string;
  description: string;
  tags: string[];
  image: string;
  links: { label: string; href: string }[];
  // A YouTube video id: the project gets a "Watch demo" that plays it in a modal.
  video?: string;
};

export const projects: Project[] = [
  {
    title: "Gift Exchange Generator",
    description:
      "Secret Santa for the digital age, built framework-free on my own event-driven architecture. 46,000+ organic users and over 70,000 gift exchange participants to date.",
    tags: ["JavaScript", "MongoDB", "Netlify"],
    image: "/GiftExchange.png",
    links: [
      { label: "Visit site", href: "https://giftexchangegenerator.netlify.app/" },
      // { label: "Code", href: "https://github.com/arootroatch/ChristmasGiftExchange" },
    ],
  },
  {
    title: "Clean Coders' Odyssey",
    description:
      "An interactive online learning platform for developers with an integrated CLI test runner and real-time chat. I led the project and created video content.",
    tags: ["Clojure", "ClojureScript", "Datomic"],
    image: "/odyssey-screenshot.png",
    links: [],
    video: "fFAGSLOcbxk",
  },
  // {
  //   title: "Sound Roots Productions",
  //   description:
  //     "The website for my own production company, with a custom scrollbar that looks like an audio console fader.",
  //   tags: ["JavaScript", "Netlify"],
  //   image: "/sound-roots.gif",
  //   links: [{ label: "Visit site", href: "https://www.soundrootsproductions.com/" }],
  // },
];
