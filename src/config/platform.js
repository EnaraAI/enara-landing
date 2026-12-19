// URLs of the enara-platform app that landing-page CTAs send visitors to.
// Authentication lives entirely in enara-platform -- this project never
// implements its own login.
const FALLBACK_APP_URL = "https://lms-test.enara.app";

const APP_URL = (import.meta.env.VITE_APP_URL || FALLBACK_APP_URL).replace(/\/+$/, "");

// "Try Demo" CTAs open the platform's one-click demo page (/demo).
export const PLATFORM_DEMO_URL = `${APP_URL}/demo`;

// "Log in" CTAs open the platform's sign-in page, which is its root.
export const PLATFORM_LOGIN_URL = APP_URL;
