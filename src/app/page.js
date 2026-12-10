import LamaNavbar from "@/components/Navbar/navbar";
import HeroSection from "./Herosection/page";
import AboutSection from "./Aboutsection/page";
import LamaFooter from "@/components/Footer/footer";
import LockedSection from "@/components/ContentGate/LockedSection";
import ImpactStoriesTeaser from "@/components/ImpactStories/ImpactStoriesTeaser";
import MerlSpotlightBanner from "@/components/MerlSpotlightSection/MerlSpotlightBanner";
import DashboardTeaser from "@/components/DashboardTeaser/DashboardTeaser";
import OrganizationsTeaser from "@/components/OrganizationsTeaser/OrganizationsTeaser";

// Data first: survey findings, then the project map and indicators, then who we are
export default function Home() {
  return (
    <>
      <LamaNavbar />

      <HeroSection />

      {/* Always visible — survey findings that lead into the dashboard */}
      <DashboardTeaser />

      {/* The local organizations behind the study — links to /stakeholders/organizations */}
      <OrganizationsTeaser />

      {/* Locked: blurred teaser of the project map and indicator platforms */}
      <LockedSection>
        <AboutSection mode="map-only" />
      </LockedSection>

      {/* What is LAMA? — the mission, for people who want the story behind the data */}
      <AboutSection mode="intro-only" />

      {/* Short previews — full content lives on /impact-stories and /AboutPage */}
      <ImpactStoriesTeaser />
      <MerlSpotlightBanner />

      <LamaFooter />
    </>
  );
}
