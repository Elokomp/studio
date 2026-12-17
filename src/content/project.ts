export type ProjectImage = {
  src: string
  alt: string
  caption?: string
}

export type Project = {
  slug: string
  number: string
  title: string
  discipline: string
  tone: string
  year: string
  role: string
  client: string
  summary: string
  duration?: string
  collaborators?: string
  coverImage?: ProjectImage
  challenge?: string
  constraints?: string[]
  contribution?: string
  process?: { title: string; description: string }[]
  designBuild?: string
  deliverables?: string[]
  outcome?: string
  evidence?: string[]
  reflection?: string
  gallery?: ProjectImage[]
}

export type ServicePackage = {
  number: string
  name: string
  timing: string
  price: string
  description: string
  scope: string[]
  deliverable: string
}
