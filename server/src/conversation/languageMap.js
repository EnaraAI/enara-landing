// Maps the detector's output (primaryLanguage + isCodeSwitched) onto the
// four stored answer-variant keys used throughout the knowledge base.

export function variantKeyFor(detection) {
  if (detection.isCodeSwitched) return "code_switch";
  if (detection.primaryLanguage === "ar-EG") return "ar_eg";
  if (detection.primaryLanguage === "arabizi") return "arabizi";
  return "en";
}

export function azureLocaleFor(variantKey) {
  // Which Azure Speech locale should read this variant aloud. Arabizi has
  // no native TTS voice, so its speech text always comes from the ar_eg
  // variant (Arabic script) — see routes/enara.js buildSpeechPayload.
  switch (variantKey) {
    case "ar_eg":
    case "arabizi":
    case "code_switch":
      return "ar-EG";
    default:
      return "en-US";
  }
}
