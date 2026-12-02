import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from './components/Navbar';
import HeroSection from './components/sections/HeroSection';
import WhoWeAreSection from './components/sections/WhoWeAreSection';
import ServicesSection from './components/sections/ServicesSection';
import CustomsImportsSection from './components/sections/CustomsImportsSection';
import CustomsExportsSection from './components/sections/CustomsExportsSection';
import GlobalLogisticsSection from './components/sections/GlobalLogisticsSection';
import ValueAddedSection from './components/sections/ValueAddedSection';
import DocumentsSection from './components/sections/DocumentsSection';
import SalientFeaturesSection from './components/sections/SalientFeaturesSection';
import ClienteleSection from './components/sections/ClienteleSection';
import ContactSection from './components/sections/ContactSection';
import Footer from './components/Footer';
import AdminPage from './components/admin/AdminPage';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const globeScrollProgressRef = useRef<number>(0);
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  const navigate = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0 });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // Hero subtle entrance stagger
      gsap.from('.hero-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Subtle hero parallax on scroll
      gsap.to('.hero-bg-parallax', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '#home',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Section reveal animations
      const reveals = gsap.utils.toArray<HTMLElement>('.gs-reveal');
      reveals.forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
        });
      });

      // Subtle image zoom & parallax on scroll
      const mediaContainers = gsap.utils.toArray<HTMLElement>('.gs-parallax-media');
      mediaContainers.forEach((media) => {
        gsap.fromTo(
          media,
          { scale: 1.08, yPercent: -3 },
          {
            scale: 1.0,
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: media,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      // Scroll-controlled 3D globe camera movement
      ScrollTrigger.create({
        trigger: '#global-logistics',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          globeScrollProgressRef.current = self.progress;
        },
      });
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return <AdminPage onNavigateHome={() => navigate('/')} />;
  }

  return (
    <div ref={rootRef} className="min-h-screen bg-[#040814] text-slate-100">
      <Navbar />
      <main>
        <HeroSection />
        <WhoWeAreSection />
        <ServicesSection />
        <CustomsImportsSection />
        <CustomsExportsSection />
        <GlobalLogisticsSection scrollProgressRef={globeScrollProgressRef} />
        <ValueAddedSection />
        <DocumentsSection />
        <SalientFeaturesSection />
        <ClienteleSection />
        <ContactSection />
      </main>
      <Footer onNavigateAdmin={() => navigate('/admin')} />
    </div>
  );
}
