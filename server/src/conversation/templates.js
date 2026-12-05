import { sanitizeArabiziFallback } from "../knowledge/translationValidation.js";

// All clarification/greeting/help/fallback text is static and stored here —
// never generated at runtime. The Arabizi fallback is validated on module
// load so a stray Arabic character can never ship silently.

export const FALLBACK = {
  en: "I don't have a reliable answer to that in ENARA's current information. You can ask me about ENARA's services, solutions, target users, or how ENARA works.",
  ar_eg: "المعلومات المتاحة عندي عن ENARA مش فيها إجابة مؤكدة على السؤال ده. تقدر تسألني عن خدمات ENARA، حلولها، بتخدم مين، أو بتشتغل إزاي.",
  arabizi: sanitizeArabiziFallback(
    "El ma3lomat el mota7a 3andy 3an ENARA mafihash egaba mo2akada 3ala el so2al da. Momken tes2alny 3an services ENARA, solutions, bt5dem meen, aw bteshtaghal ezay."
  ),
  code_switch: "المعلومات المتاحة عندي عن ENARA مش كفاية عشان أديك reliable answer. ممكن تسألني عن services، solutions، target users، أو ENARA بتشتغل إزاي.",
};

export const CLARIFICATION_INTRO = {
  en: "I'm not fully sure which of these you mean:",
  ar_eg: "مش متأكد قوي أنت قاصد أنهي حاجة من دول:",
  arabizi: "Mesh mota2ked awy enta 2ased anhy 7aga men dol:",
  code_switch: "مش متأكد قوي enta 2aased إيه بالظبط من دول:",
};

export const GREETING = {
  en: "Hi! I'm the ENARA assistant. Ask me anything about ENARA — what it is, who it's for, or how it works.",
  ar_eg: "أهلاً! أنا مساعد ENARA. اسألني أي حاجة عن ENARA — هي إيه، بتخدم مين، أو بتشتغل إزاي.",
  arabizi: "Ahlan! Ana el mosa3ed bta3 ENARA. Es2alny ay 7aga 3an ENARA — heya eh, bt5dem meen, aw bteshtaghal ezay.",
  code_switch: "أهلاً! أنا الـassistant بتاع ENARA. اسألني أي حاجة عن ENARA.",
};

export const THANKS_REPLY = {
  en: "You're welcome! Anything else you'd like to know about ENARA?",
  ar_eg: "العفو! حابب تعرف حاجة تانية عن ENARA؟",
  arabizi: "El 3afw! 7abeb te3raf 7aga tanya 3an ENARA?",
  code_switch: "العفو! في حاجة تانية حابب تعرفها عن ENARA؟",
};

export const GOODBYE = {
  en: "Thanks for stopping by! Come back anytime you have questions about ENARA.",
  ar_eg: "شكرًا لوقتك! ارجعلي في أي وقت لو عندك أي سؤال عن ENARA.",
  arabizi: "Shokran le wa2tak! Erga3ly fi ay wa2t lw 3andak so2al 3an ENARA.",
  code_switch: "شكرًا لوقتك! ارجعلي any time لو عندك سؤال عن ENARA.",
};

export const HELP = {
  en: "You can type or say a question about ENARA, ask me to repeat, explain more, make an answer shorter, or switch languages (Arabic, Arabizi, or English).",
  ar_eg: "تقدر تكتب أو تقول سؤال عن ENARA، أو تطلب مني أكرر الإجابة، أو أشرح أكتر، أو أختصر الإجابة، أو تغيّر اللغة.",
  arabizi: "Te2dar tekteb aw te2ol so2al 3an ENARA, aw teltelib meny akrar el egaba, aw ashra7 aktar, aw a5tasar el egaba, aw teghayar el logha.",
  code_switch: "تقدر تكتب سؤال عن ENARA، أو تطلب repeat، أو explain more، أو تغيّر الـlanguage.",
};

export const NO_PREVIOUS_ANSWER = {
  en: "I don't have a previous answer to repeat yet — ask me a question first.",
  ar_eg: "معنديش إجابة سابقة أكررها لسه — اسألني سؤال الأول.",
  arabizi: "Ma3andesh egaba sab2a akararha lessa — es2alny so2al el awal.",
  code_switch: "معنديش previous answer أكررها لسه — اسألني سؤال الأول.",
};

export function templateFor(bank, language) {
  return bank[language] || bank.en;
}
