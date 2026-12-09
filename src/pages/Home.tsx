import { Hero, Fan } from '../home/Hero'
import { Bestsellers, Categories, Manifesto } from '../home/Collection'
import { Rituals } from '../home/Story'
import { Why, WordBand } from '../home/Proof'
import { Atelier, Closing, Ingredients, Standard, Sustainability } from '../home/Brand'
import { Page } from '../shell'

export default function Home({ ready }: { ready: boolean }) {
  return (
    <Page>
      <Hero ready={ready} />
      <Manifesto />
      <Fan />
      <Categories />
      <Bestsellers />
      <Rituals />
      <Atelier />
      <Ingredients />
      <Why />
      <WordBand />
      <Standard />
      <Sustainability />
      <Closing />
    </Page>
  )
}
