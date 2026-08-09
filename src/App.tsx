import './App.css';
import { useEffect, useState } from 'react';
import About from './components/About';
import Header from './components/Header';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Technology from './components/Technology';
import Contact from './components/Contact';
import ParticlesEffect from './components/ParticlesEffect';
import Footer from './components/Footer';
import LoadingScreen from './components/LoadingScreen';

function App() {
  const [showLoading, setShowLoading] = useState(true);

  return (
    <>
      {showLoading ? (
        <LoadingScreen onComplete={() => setShowLoading(false)} />
      ) : (
        <>
          <ParticlesEffect />
          <Header/>
          <Hero/>
          <About/>
          <Technology/>
          <Projects/>
          <Contact/>
          <Footer/>
        </>
      )}
      
    </>
  )
}

export default App
