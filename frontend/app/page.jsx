'use client';

import { useState } from 'react';

import Nav from '@/components/Navbar';
import Hero from '@/components/Hero';
import FeaturedWork from '@/components/FeaturedWork';
import AboutMe from '@/components/AboutMe';
import MyWork from '@/components/MyWork';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import FloatSection from '@/components/FloatSection';
import VideoModal from '@/components/VideoModal';

const Home = () => {
  const [selectedVideo, setSelectedVideo] = useState(null);

  return (
    <main className="min-h-screen bg-transparent text-[#f6f2ec]">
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
