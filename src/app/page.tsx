import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import TryTheLook from '@/components/TryTheLook';
import Inside from '@/components/Inside';
import Story from '@/components/Story';
import Testimonials from '@/components/Testimonials';
import Stockists from '@/components/Stockists';
import DirectOrder from '@/components/DirectOrder';
import Newsletter from '@/components/Newsletter';
import Footer from '@/components/Footer';
import CartPill from '@/components/CartPill';
import ZipperLoader from '@/components/ZipperLoader';
export default function Page() { return <><ZipperLoader /><a className="skip" href="#main">Skip to content</a><Navigation /><main id="main"><Hero /><TryTheLook /><Inside /><Story /><Testimonials /><Stockists /><DirectOrder /><Newsletter /></main><Footer /><CartPill /></>; }
