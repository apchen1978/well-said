// The daily lesson and its published recordings stay unchanged.
const more = [
  ["Sure. How many bags do you have?", "沒問題。你有幾件行李？"],
  ["Just one suitcase and a backpack.", "只有一個行李箱和一個背包。"],
  ["Great. What are you wearing so I can spot you?", "好。你穿什麼？這樣我才認得出你。"],
  ["I’m wearing a blue jacket and carrying a red backpack.", "我穿藍色外套，背著紅色背包。"],
  ["I see you now. Can you see me waving?", "我看到你了。你看到我在揮手嗎？"],
  ["Yes, I see you! I’ll be right there.", "看到了！我馬上過來。"],
];

export function driverPractice(lesson) {
  return {...lesson, lines: [...lesson.lines, ...more]};
}
