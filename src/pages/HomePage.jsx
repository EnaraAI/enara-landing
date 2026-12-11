import Hero from "../components/Hero.jsx";
import TutorShowcase from "../components/TutorShowcase.jsx";
import Pillars from "../components/Pillars.jsx";
import Mastery from "../components/Mastery.jsx";
import AvatarExperience from "../components/AvatarExperience.jsx";
import Audiences from "../components/Audiences.jsx";
import Numbers from "../components/Numbers.jsx";
import Connects from "../components/Connects.jsx";
import FinalCta from "../components/FinalCta.jsx";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TutorShowcase />
      <Pillars />
      <Mastery />
      <AvatarExperience />
      <Audiences />
      <Numbers />
      <Connects />
      <FinalCta />
    </>
  );
}
