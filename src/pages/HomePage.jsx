import Hero from "../components/Hero.jsx";
import TutorShowcase from "../components/TutorShowcase.jsx";
import Pillars from "../components/Pillars.jsx";
import Mastery from "../components/Mastery.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import AvatarExperience from "../components/AvatarExperience.jsx";
import Audiences from "../components/Audiences.jsx";
import Connects from "../components/Connects.jsx";
import FinalCta from "../components/FinalCta.jsx";

// The live tutor call (AvatarExperience, #avatar) sits lower on the page;
// the hero and the "How it works" section both link to it.
export default function HomePage() {
  return (
    <>
      <Hero />
      <TutorShowcase />
      <Pillars />
      <Mastery />
      <HowItWorks />
      <Audiences />
      <Connects />
      <AvatarExperience />
      <FinalCta />
    </>
  );
}
