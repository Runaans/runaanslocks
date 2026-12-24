import Seo from "../components/Seo";
import Herobar from "../components/Herobar";
import WinsTicker from "../components/WinsTicker";
import Results from "../components/Results";
import Explore from "../components/Explore";
import Reviews from "../components/Reviews";
import Price from "../components/Price";
import Faq from "../components/Questions";
import About from "../components/About";
import Contact from "../components/Contact";
import { faqSchema } from "../lib/schema";

const Home = () => (
  <>
    <Seo
      title={null}
      description="Free daily sports betting picks backed by data, transparent unit tracking, and a 150+ member Discord covering the NFL, NBA, MLB and NHL. Join Runaans Locks free, no card required."
      path="/"
      schema={faqSchema()}
    />

    <Herobar />
    <WinsTicker />
    <Results />
    <Explore />
    <Reviews />
    <Price />
    <Faq />
    <About />
    <Contact />
  </>
);

export default Home;
