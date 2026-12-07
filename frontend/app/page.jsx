'use client';

import { useState, useEffect } from 'react';
import Aos from 'aos';
import 'aos/dist/aos.css';

import Nav from '@/components/Navbar';
import Hero from '@/components/Hero';
import FeaturedWork from '@/components/FeaturedWork';
import AboutMe from '@/components/AboutMe';
import MyWork from '@/components/MyWork';
import Testimonials from '@/components/Testimonials';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import FloatSection from '@/components/FloatSection';
import VideoModal from '@/components/VideoModal';

const Home = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    Aos.init({
      duration: 600,
      once: true,
      easing: 'ease-out-cubic',
    });
  }, []);

  return (
    <main className="min-h-screen bg-transparent text-[#f2f2f3]">
      <Nav />
      <Hero />
      <FloatSection>
        <FeaturedWork onPlayVideo={setSelectedVideo} />
      </FloatSection>
      <FloatSection>
        <AboutMe />
      </FloatSection>
      <FloatSection>
        <MyWork onPlayVideo={setSelectedVideo} />
      </FloatSection>
      <FloatSection>
        <Testimonials />
      </FloatSection>
      <FloatSection>
        <Contact />
      </FloatSection>
      <Footer />

      <VideoModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </main>
  );
};

export default Home;
