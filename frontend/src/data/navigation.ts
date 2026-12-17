import { policy } from './policies'

export interface NavLink {
  label: string
  href: string
}

/** The menu bar at the bottom of the home page, left to right. */
export const mainMenu: readonly NavLink[] = [
  { label: 'shop', href: '#shop' },
  { label: 'film', href: '#film' },
  { label: 'contact', href: '#contact' },
  { label: 'lookbook', href: '#lookbook' },
]

export interface PolicyLink extends NavLink {
  /** id of the section on the policies page */
  sectionId: string
  /** title in the policies page's side list */
  tocLabel: string
  /** extra words in the side list, hidden on small screens ("Terms" + " of sale") */
  tocMore?: string
}

/** The four policy sections, in order. */
export const policyLinks: readonly PolicyLink[] = [
  { label: 'terms', href: '#terms', sectionId: 'p-terms', tocLabel: 'Terms', tocMore: ' of sale' },
  { label: 'shipping', href: '#shipping', sectionId: 'p-shipping', tocLabel: 'Shipping' },
  { label: 'returns', href: '#returns', sectionId: 'p-returns', tocLabel: 'Returns' },
  { label: 'privacy', href: '#privacy', sectionId: 'p-privacy', tocLabel: 'Privacy' },
]

/** Every address that opens the policies page. */
export const POLICIES_HREF = '#policies'

export const HOME_HREF = '#home'

const instagramHandle = policy.instagram.replace(/^@/, '')
const phoneDigits = policy.phone.replace(/\D/g, '')

/** Ways to reach IBURURU: the icons on the contact page and links on the holding page. */
export const contactLinks = {
  email: { label: 'Email', title: policy.email, href: `mailto:${policy.email}` },
  instagram: {
    label: 'Instagram',
    title: policy.instagram,
    href: `https://instagram.com/${instagramHandle}`,
  },
  whatsapp: { label: 'WhatsApp', title: policy.phone, href: `https://wa.me/${phoneDigits}` },
} as const
