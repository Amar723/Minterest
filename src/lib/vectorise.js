const CATEGORIES = {
  handbag:   ["bag","tote","handbag","clutch","crossbody","shoulder","bucket","sling","purse","pouch"],
  leather:   ["leather","suede","canvas","denim","rattan","woven","fabric","vinyl"],
  food:      ["sourdough","bread","focaccia","recipe","baking","cooking","food","meal","dish","pasta","cake"],
  drink:     ["matcha","latte","coffee","brew","tea","smoothie","drink","cocktail","juice","wine"],
  interior:  ["living","room","kitchen","shelf","interior","design","decor","planter","furniture","home","apartment"],
  fashion:   ["outfit","style","fashion","clothing","wear","dress","jeans","trousers","blouse","coat","shoes"],
  art:       ["painting","abstract","oil","art","illustration","sketch","drawing","print","gallery","studio"],
  travel:    ["travel","city","street","architecture","landmark","beach","mountain","coast","hotel","destination"],
  garden:    ["plant","garden","succulent","flower","botanical","green","nature","outdoor","floral","herbs"],
  wellness:  ["yoga","fitness","workout","mindfulness","meditation","health","wellness","pilates","running"],
  tech:      ["iphone","laptop","setup","desk","monitor","keyboard","mac","gadget","tech","software"],
  pets:      ["dog","cat","puppy","kitten","pet","animal","labrador","golden","retriever","breed"],
};

export function textToVector(text) {
  const lower = (text || "").toLowerCase();
  const vec = {};

  for (const [cat, words] of Object.entries(CATEGORIES)) {
    const hits = words.filter((w) => lower.includes(w)).length;
    if (hits > 0) vec[cat] = hits;
  }

  for (const w of lower.split(/\s+/)) {
    if (w.length > 4) vec[`w_${w}`] = (vec[`w_${w}`] || 0) + 1;
  }

  return vec;
}
