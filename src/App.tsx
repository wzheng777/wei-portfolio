import { useEffect, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { About, Contact, Experience, Footer, Skills, Work } from './components/Sections'
import { SceneHost } from './components/SceneHost'
import { hasWebGL, scrollState } from './lib/motion'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [webgl] = useState(hasWebGL)
  useEffect(() => {
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => { scrollState.progress = s.progress } })
    return () => st.kill()
  }, [])
  return (
    <>
      <SceneHost webgl={webgl} />
      <Nav />
      <main id="main" className="relative z-10">
        <Hero webgl={webgl} />
        <About />
        <Experience />
        <Skills />
        <Work />
        <Contact />
      </main>
      <div className="relative z-10"><Footer /></div>
    </>
  )
}
