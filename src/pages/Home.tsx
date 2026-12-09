import { Hero, Fan } from '../home/Hero'
import { Bestsellers, Categories, Manifesto } from '../home/Collection'
import { Artists, Rituals, Studios } from '../home/Story'
import { FAQ, Pricing, Signup, Testimonials, Why, WordBand } from '../home/Proof'
import { Page } from '../shell'
import { BookBand } from '../booking'


export default function Home({ ready }: { ready: boolean }) {
  return (
    <Page>
      <Hero ready={ready} />
      <Manifesto />
      <Fan />
      <Categories />
      <Bestsellers />
      <Rituals />
      <Studios />
      <Artists />
      <Why />
      <WordBand />
      <Testimonials />
      <Pricing />
      <FAQ />
      <Signup />
      <BookBand />
    </Page>
  )
}
