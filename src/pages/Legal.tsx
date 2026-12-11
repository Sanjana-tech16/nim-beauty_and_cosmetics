import { Link, useParams } from 'react-router-dom'
import { BRAND, CONTACT, img } from '../data'
import { Page } from '../shell'
import { Btn, Split } from '../ui'

/* ───────── Privacy, terms and cookies ───────── */
type Doc = { title: string; intro: string; sections: { h: string; p: string[] }[] }

export const LEGAL: Record<string, Doc> = {
  privacy: {
    title: 'Privacy *Policy*',
    intro: `Your trust matters to us. This policy explains what information ${BRAND} collects, why we collect it and how we keep it safe.`,
    sections: [
      { h: 'Information we collect', p: [
        'When you write to us, subscribe to our letters or browse this website, we may collect your name, email address, phone number and the messages you send.',
        'We also collect basic technical information such as your browser type, device and the pages you visit, so we can keep the website fast and easy to use.',
      ] },
      { h: 'How we use it', p: [
        'To reply to your questions, share news about our collections when you have asked us to, and improve our website and products.',
        'We never sell your personal information, and we only share it with trusted partners who help us run this website, under strict confidentiality.',
      ] },
      { h: 'Keeping it safe', p: [
        'Your information is stored securely and kept only for as long as it is needed. We follow the Information Technology Act, 2000 and the Digital Personal Data Protection Act, 2023.',
      ] },
      { h: 'Your choices', p: [
        `You can ask to see, correct or delete the information we hold about you at any time by writing to ${CONTACT.email}. You can unsubscribe from our emails with one click.`,
      ] },
    ],
  },
  terms: {
    title: 'Terms of *Use*',
    intro: `By using the ${BRAND} website you agree to these terms. Please read them carefully.`,
    sections: [
      { h: 'Using this website', p: [
        'This website is provided for information and inspiration. You agree to use it lawfully and not to misuse, copy or interfere with any part of it.',
      ] },
      { h: 'Products and content', p: [
        'Product images, colours and descriptions are shown as accurately as possible, but may vary slightly on different screens. Prices and availability may change without notice.',
        `All text, photography, logos and designs on this website belong to ${BRAND} or its licensors and may not be reused without written permission.`,
      ] },
      { h: 'Skin safety', p: [
        'Always read the ingredient list and do a patch test before using a new product. If irritation occurs, stop use and consult a dermatologist.',
      ] },
      { h: 'Liability', p: [
        `${BRAND} is not responsible for any loss arising from the use of this website, to the extent permitted by law. These terms are governed by the laws of India.`,
      ] },
      { h: 'Changes', p: [
        'We may update these terms from time to time. The latest version will always be available on this page.',
      ] },
    ],
  },
  cookies: {
    title: 'Cookie *Policy*',
    intro: 'Cookies are small files saved in your browser. Here is how we use them.',
    sections: [
      { h: 'Essential cookies', p: [
        'These keep the website working, for example remembering the products you have saved to your favourites.',
      ] },
      { h: 'Performance cookies', p: [
        'These help us understand which pages are visited most, so we can improve the experience. The information is anonymous.',
      ] },
      { h: 'Managing cookies', p: [
        'You can clear or block cookies at any time in your browser settings. Some parts of the website may not work as well without them.',
      ] },
    ],
  },
}

export function Legal() {
  const { doc = '' } = useParams()
  const d = LEGAL[doc] ?? LEGAL.privacy
  return (
    <Page>
      <section className="shop-hero">
        <img src={img('t-silk')} alt="" />
        <div className="wrap">
          <p className="eyebrow">Legal</p>
          <Split as="h1" text={d.title} className="display-xl" />
          <p className="lede">{d.intro}</p>
        </div>
      </section>
      <section className="wrap legal">
        {d.sections.map((s) => (
          <div key={s.h} className="legal-block">
            <h2>{s.h}</h2>
            {s.p.map((t) => <p key={t}>{t}</p>)}
          </div>
        ))}
        <p className="legal-meta">Last updated: December 2026 · Questions? <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
        <nav className="legal-nav">
          {Object.entries(LEGAL).filter(([k]) => k !== doc).map(([k, v]) => (
            <Link key={k} to={`/legal/${k}`}>{v.title.replace(/\*/g, '')} →</Link>
          ))}
        </nav>
        <Btn to="/">Back to home</Btn>
      </section>
    </Page>
  )
}
