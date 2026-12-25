export const foodNeeds = ['Vegetarian', 'Vegan', 'No pork', 'No beef', 'No raw fish', 'No shellfish', 'Halal', 'Kosher', 'Gluten free', 'Nut allergy', 'Egg allergy', 'Dairy free'] as const;

const cards: Record<string, [string, string]> = {
  Vegetarian: ['肉と魚は食べられません。だしも野菜だけでお願いします。', 'I do not eat meat or fish. Please use vegetable broth only.'],
  Vegan: ['肉、魚、卵、乳製品は食べられません。', 'I do not eat meat, fish, eggs or dairy.'],
  'No pork': ['豚肉は食べられません。', 'I cannot eat pork.'],
  'No beef': ['牛肉は食べられません。', 'I cannot eat beef.'],
  'No raw fish': ['生の魚は食べられません。', 'I cannot eat raw fish.'],
  'No shellfish': ['貝とエビ、カニは食べられません。', 'I cannot eat shellfish, shrimp or crab.'],
  Halal: ['ハラールの食べ物だけ食べられます。豚肉とお酒は使わないでください。', 'I eat halal food only. Please use no pork and no alcohol.'],
  Kosher: ['コーシャの食べ物だけ食べられます。', 'I eat kosher food only.'],
  'Gluten free': ['小麦と、小麦の入ったしょうゆは食べられません。', 'I cannot eat wheat, or soy sauce with wheat.'],
  'Nut allergy': ['ナッツのアレルギーがあります。', 'I am allergic to nuts.'],
  'Egg allergy': ['卵のアレルギーがあります。', 'I am allergic to eggs.'],
  'Dairy free': ['乳製品は食べられません。', 'I cannot eat dairy.'],
};

/** Text to show to restaurant staff. It has to be checked by a native speaker before launch. */
export function staffCard(needs: readonly string[], note: string): { ja: string; en: string } | null {
  const rows = needs.map((n) => cards[n]).filter((r): r is [string, string] => !!r);
  if (!rows.length) return null;
  const cookedFish = needs.includes('No raw fish') && /cooked/i.test(note);
  return { ja: rows.map((r) => r[0]).join('') + (cookedFish ? '火を通した魚は大丈夫です。' : ''), en: rows.map((r) => r[1]).join(' ') + (cookedFish ? ' Cooked fish is fine.' : '') };
}
