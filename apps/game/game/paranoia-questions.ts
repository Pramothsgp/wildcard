// Paranoia: questions to suggest to a player who is stuck, and what bots ask and answer. Client-safe.

/** `point` questions are answered by naming a player, `text` ones in words. */
export type AnswerType = "text" | "point";

export const QUESTIONS: { text: string; answer: AnswerType }[] = [
  { text: "Who here would survive longest on a desert island?", answer: "point" },
  { text: "Who here is most likely to be late to their own party?", answer: "point" },
  { text: "Who here would you trust with your phone unlocked?", answer: "point" },
  { text: "Who here tells the worst jokes?", answer: "point" },
  { text: "Who here would win a talent show?", answer: "point" },
  { text: "Who here is most likely to become famous?", answer: "point" },
  { text: "Who here would be first out in a horror film?", answer: "point" },
  { text: "Who here gives the best advice?", answer: "point" },
  { text: "Who here is secretly the most competitive?", answer: "point" },
  { text: "Who here would you pick for a quiz team?", answer: "point" },
  { text: "Who here is most likely to laugh at the wrong moment?", answer: "point" },
  { text: "Who here could talk their way out of anything?", answer: "point" },
  { text: "Who here spends the longest getting ready?", answer: "point" },
  { text: "Who here would forget their own birthday?", answer: "point" },
  { text: "Who here is the best cook?", answer: "point" },
  { text: "Who here would you call at 3am for help?", answer: "point" },
  { text: "Who here is most likely to get lost with a map in hand?", answer: "point" },
  { text: "Who here has the best taste in music?", answer: "point" },
  { text: "Who here would make the strictest teacher?", answer: "point" },
  { text: "Who here is most likely to adopt ten cats?", answer: "point" },
  { text: "Who here would you swap lives with for a day?", answer: "point" },
  { text: "Who here keeps a secret best?", answer: "point" },
  { text: "Who here would eat the last slice without asking?", answer: "point" },
  { text: "Who here is the worst at replying to messages?", answer: "point" },
  { text: "What food could you eat every day?", answer: "text" },
  { text: "What is the most useless thing you own?", answer: "text" },
  { text: "What song do you sing when nobody is around?", answer: "text" },
  { text: "What is your most irrational fear?", answer: "text" },
  { text: "What would you buy first if you won the lottery?", answer: "text" },
  { text: "What is the worst gift you have ever been given?", answer: "text" },
  { text: "What job would you be terrible at?", answer: "text" },
  { text: "What is the last thing you searched for online?", answer: "text" },
  { text: "What habit of yours annoys other people?", answer: "text" },
  { text: "What film have you watched far too many times?", answer: "text" },
  { text: "What is the silliest thing you have cried about?", answer: "text" },
  { text: "What would your superpower be?", answer: "text" },
  { text: "What is the strangest thing you have eaten?", answer: "text" },
  { text: "What did you want to be when you were ten?", answer: "text" },
  { text: "What is one thing you pretend to like?", answer: "text" },
  { text: "What is the longest you have gone without sleep, in hours?", answer: "text" },
];

/** What a bot says to a question it can't read. */
export const ANSWERS = [
  "No comment", "Honestly? Yes", "Never, not once", "Only on weekends", "That's classified", "More often than I'd admit",
  "Pizza, obviously", "Ask me again tomorrow", "Seven", "My lawyer says no", "Twice, and I regret nothing", "It depends who's asking",
];
