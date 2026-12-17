import { getAdmins } from "@/app/actions/public/adminAction";
import FeaturedBook from "@/components/Home/Book";
import CallToAction from "@/components/Home/CallToAction";
import HeroSection, { type HeroAdmin } from "@/components/Home/HeroSection";
import HowItWork from "@/components/Home/How-It-Work";
import OurServices from "@/components/Home/OurServices";
import WhyChooseUs from "@/components/Home/Why-Choose-Us";

export default async function Home() {
  const adminsResponse = await getAdmins();
  const initialAdmins = adminsResponse.success
    ? (adminsResponse.data as HeroAdmin[])
    : undefined;

  return (
    <div className="bg-gray-200">
      <HeroSection initialAdmins={initialAdmins} />
      <WhyChooseUs />
      <OurServices />
      <HowItWork />
      <FeaturedBook />
      <CallToAction />
    </div>
  );
}
