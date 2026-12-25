import type {TypedObject} from 'astro-portabletext/types'

export interface Article {
  slug: string
  title: string
  excerpt: string
  category: '技术' | '随笔' | '设计'
  tags: string[]
  date: string
  minutes: number
  image?: string
  imageAlt?: string
  featured?: boolean
  sections: {id: string; title: string; paragraphs: string[]; code?: string}[]
  body?: TypedObject[]
  imageCaption?: string
}

export interface Project {
  slug: string
  name: string
  subtitle: string
  description: string
  tags: string[]
  status: string
  variant: 'journal' | 'links' | 'palette'
  links: {label: string; url: string}[]
  details: string[]
  body?: TypedObject[]
  image?: string
}

export interface Photo {
  id: string
  title: string
  src: string
  alt: string
  category: '自然' | '日常' | '城市' | '插画'
  date: string
  location: string
  note: string
  source: string
  sourceLabel?: string
}

export interface Friend {
  name: string
  url: string
  initial: string
  description: string
  type: string
  color: 'terracotta' | 'sage' | 'rose' | 'sand'
  avatar?: string
}

export const formatDate = (date: string) => date.replaceAll('-', '.')
