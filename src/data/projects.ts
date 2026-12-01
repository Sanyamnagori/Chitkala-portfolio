export interface Project {
  id: string
  title: string
  year: string
  services: string
  image?: string
  imageOffsetY?: number
  borderRadius: 20 | 30
  color?: string
}

export const projects: Project[] = [
  {
    id: 'travel-amore',
    title: 'Travel AMore',
    year: '2026',
    services: 'Logo Design, Visual Identity, Social Media',
    image: '/assets/travel-amore.png',
    imageOffsetY: -209,
    borderRadius: 30,
    color: '#b58a3f',
  },
  {
    id: 'divya-jyot',
    title: 'Divya Jyot',
    year: '2026',
    services: 'Logo Design, Brand Manual',
    image: '/assets/projects/divya-jyot/hero.png',
    borderRadius: 30,
    color: '#BDAD63',
  },
  {
    id: 'traveling-self',
    title: 'The Traveling Self',
    year: '2025',
    services: 'Design & Print Production',
    image: '/assets/projects/traveling-self/hero.png',
    borderRadius: 30,
    color: '#D7A340',
  },
  {
    id: 'impulse-new-delhi',
    title: 'Impulse New Delhi',
    year: '2026',
    services: 'Complete Branding & Creative Services',
    image: '/assets/projects/impulse/hero.png',
    borderRadius: 30,
    color: '#E34234',
  },
  {
    id: 'vatsalya',
    title: 'Vatsalya International Pre school',
    year: '2026',
    services: 'Complete Branding & Creative Services',
    image: '/assets/projects/vatsalya/hero.png',
    borderRadius: 30,
    color: '#E34234',
  },
]

export const filterTags = {
  row1: ['All', 'Ecommerce', 'Food & Beverage', 'Entertainment'],
  row2: ['Tech', 'Industrial', 'Travel', 'See More'],
} as const

export const navLinks = [
  { label: 'Home', href: '#' },
  { label: 'About Us', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'Contact Us', href: '#contact' },
] as const
