export interface Question {
  id: number;
  text: string;
  options: Option[];
}

export interface Option {
  text: string;
  scores: {
    happy: number;
    extrovert: number;
    introvert: number;
    depressed: number;
    cryingForHelp: number;
  };
}

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "How do you feel when you wake up in the morning?",
    options: [
      { text: "Ready to take on the world!", scores: { happy: 3, extrovert: 2, introvert: 0, depressed: 0, cryingForHelp: 0 } },
      { text: "A bit tired, but okay.", scores: { happy: 1, extrovert: 0, introvert: 1, depressed: 0, cryingForHelp: 0 } },
      { text: "I wish I could stay in bed forever.", scores: { happy: 0, extrovert: 0, introvert: 1, depressed: 2, cryingForHelp: 1 } },
      { text: "Heavy, like a weight is on my chest.", scores: { happy: 0, extrovert: 0, introvert: 0, depressed: 3, cryingForHelp: 3 } },
    ]
  },
  {
    id: 2,
    text: "A large social gathering is happening tonight. You...",
    options: [
      { text: "Are the first one there, ready to mingle!", scores: { happy: 1, extrovert: 4, introvert: 0, depressed: 0, cryingForHelp: 0 } },
      { text: "Go, but stick to people you know.", scores: { happy: 1, extrovert: 1, introvert: 2, depressed: 0, cryingForHelp: 0 } },
      { text: "Stay home and read a book or watch a movie.", scores: { happy: 1, extrovert: 0, introvert: 4, depressed: 0, cryingForHelp: 0 } },
      { text: "Can't find the energy to even think about it.", scores: { happy: 0, extrovert: 0, introvert: 1, depressed: 3, cryingForHelp: 1 } },
    ]
  },
  {
    id: 3,
    text: "When something goes wrong, your first thought is...",
    options: [
      { text: "It's a challenge I can overcome!", scores: { happy: 3, extrovert: 1, introvert: 0, depressed: 0, cryingForHelp: 0 } },
      { text: "I'll figure it out eventually.", scores: { happy: 1, extrovert: 0, introvert: 1, depressed: 0, cryingForHelp: 0 } },
      { text: "Why does this always happen to me?", scores: { happy: 0, extrovert: 0, introvert: 1, depressed: 2, cryingForHelp: 1 } },
      { text: "I can't handle this anymore.", scores: { happy: 0, extrovert: 0, introvert: 0, depressed: 2, cryingForHelp: 4 } },
    ]
  },
  {
    id: 4,
    text: "How often do you feel connected to others?",
    options: [
      { text: "All the time, I love people!", scores: { happy: 2, extrovert: 3, introvert: 0, depressed: 0, cryingForHelp: 0 } },
      { text: "Sometimes, with close friends.", scores: { happy: 1, extrovert: 1, introvert: 2, depressed: 0, cryingForHelp: 0 } },
      { text: "Rarely, I feel like an outsider.", scores: { happy: 0, extrovert: 0, introvert: 3, depressed: 2, cryingForHelp: 1 } },
      { text: "I feel completely invisible.", scores: { happy: 0, extrovert: 0, introvert: 1, depressed: 3, cryingForHelp: 3 } },
    ]
  },
  {
    id: 5,
    text: "What does your ideal weekend look like?",
    options: [
      { text: "An adventure with a group of friends.", scores: { happy: 2, extrovert: 4, introvert: 0, depressed: 0, cryingForHelp: 0 } },
      { text: "A mix of social time and alone time.", scores: { happy: 2, extrovert: 1, introvert: 1, depressed: 0, cryingForHelp: 0 } },
      { text: "Complete solitude in nature.", scores: { happy: 2, extrovert: 0, introvert: 4, depressed: 0, cryingForHelp: 0 } },
      { text: "Sleeping through it to avoid the world.", scores: { happy: 0, extrovert: 0, introvert: 1, depressed: 4, cryingForHelp: 2 } },
    ]
  }
];

export type ResultCategory = 'happy' | 'extrovert' | 'introvert' | 'depressed' | 'cryingForHelp';

export const CATEGORY_INFO = {
  happy: {
    title: "The Radiant Soul",
    description: "You radiate positivity and find joy in the little things. Your outlook is bright and resilient.",
    color: "#fbbf24"
  },
  extrovert: {
    title: "The Social Dynamo",
    description: "You thrive on interaction and energy from others. You're the life of the party and a natural connector.",
    color: "#3b82f6"
  },
  introvert: {
    title: "The Quiet Observer",
    description: "You find strength in solitude and deep reflection. Your inner world is rich and meaningful.",
    color: "#10b981"
  },
  depressed: {
    title: "The Heavy Heart",
    description: "Things feel difficult right now. You're carrying a lot, and it's okay to feel this way. Please consider reaching out to someone.",
    color: "#6366f1"
  },
  cryingForHelp: {
    title: "The Silent Plea",
    description: "You are going through an incredibly tough time. Your feelings are valid, but you don't have to carry this alone. Help is available.",
    color: "#ef4444"
  }
};
