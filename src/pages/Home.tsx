import { Hero, Fan } from '../home/Hero'
import { Bestsellers, Categories, Manifesto } from '../home/Collection'
import { Artists, Journey, Rituals, Studios } from '../home/Story'
import { FAQ, Pricing, Signup, Testimonials, Why, WordBand } from '../home/Proof'
import { Page, SectionRail } from '../shell'
import { BookBand } from '../booking'

const RAIL = [
  { id: 'top', label: 'Home' }, { id: 'manifesto', label: 'Philosophy' }, { id: 'categories', label: 'Categories' },
  { id: 'bestsellers', label: 'Bestsellers' }, { id: 'rituals', label: 'Rituals' }, { id: 'journey', label: 'Journey' },
  { id: 'studios', label: 'Studios' }, { id: 'artists', label: 'Artists' }, { id: 'why', label: 'Why LUMÈ' },
  { id: 'reviews', label: 'Reviews' }, { id: 'membership', label: 'Membership' }, { id: 'faq', label: 'FAQ' }, { id: 'join', label: 'Join' }, { id: 'book', label: 'Book' },
]

export default function Home({ ready }: { ready: boolean }) {
  return (
    <Page>
      <SectionRail ids={RAIL} />
      <Hero ready={ready} />
      <Manifesto />
      <Fan />
      <Categories />
      <Bestsellers />
      <Rituals />
      <Journey />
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
