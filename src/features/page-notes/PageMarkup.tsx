import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { getLocaleFromPath, localeContent, localeIds } from '../../content/locales'
import './page-notes.css'

type Audience = 'private' | 'eloisa'
type AnnotationKind = 'question' | 'idea' | 'follow-up' | 'note'
type MarkerColor = 'lemon' | 'peach' | 'mint' | 'sky' | 'lilac'

const ANNOTATION_KINDS: { value: AnnotationKind; label: string; mark: string }[] = [
  { value: 'question', label: 'Question', mark: '?' },
  { value: 'idea', label: 'Idea', mark: '✳' },
  { value: 'follow-up', label: 'Follow-up', mark: '↗' },
  { value: 'note', label: 'Note', mark: '·' },
]

const MARKER_COLORS: { value: MarkerColor; label: string }[] = [
  { value: 'lemon', label: 'Lemon' },
  { value: 'peach', label: 'Peach' },
  { value: 'mint', label: 'Mint' },
  { value: 'sky', label: 'Sky' },
  { value: 'lilac', label: 'Lilac' },
]

function getKindLabel(kind: AnnotationKind): string {
  return ANNOTATION_KINDS.find((option) => option.value === kind)?.label ?? 'Note'
}

function getAnnotationPageLabel(annotation: Annotation): string {
  const segments = annotation.path.split('/').filter(Boolean)
  const pageSegments = localeIds.includes(segments[0] as (typeof localeIds)[number])
    ? segments.slice(1)
    : segments
  return pageSegments.length === 0 ? 'Home page' : annotation.pageTitle
}

type SelectionAnchor = {
  quote: string
  sectionIndex: number
  occurrence: number
  visualIndex?: number
  bounds: { left: number; top: number; bottom: number }
}

type Annotation = {
  id: string
  path: string
  pageTitle: string
  sectionIndex: number
  section: string
  quote: string
  occurrence: number
  visualIndex?: number
  comment: string
  audience: Audience
  kind: AnnotationKind
  markerColor: MarkerColor
  createdAt: string
}

type StoredAnnotations = {
  version: 1
  annotations: Annotation[]
}

type PageSection = {
  element: HTMLElement
  label: string
  index: number
}

type HighlightRect = {
  id: string
  markerColor: MarkerColor
  left: number
  top: number
  width: number
  height: number
  pin: boolean
}

const STORAGE_KEY = 'portfolio-margin-notes-v1'
const GUIDE_KEY = 'portfolio-margin-notes-guide-seen'
const EMPTY_ANNOTATIONS: StoredAnnotations = { version: 1, annotations: [] }

function getText(element: HTMLElement | null): string {
  if (!element) return ''
  const clone = element.cloneNode(true) as HTMLElement
  clone.querySelectorAll('br').forEach((lineBreak) => lineBreak.replaceWith(' '))
  return (clone.textContent ?? '').trim().replace(/\s+/g, ' ')
}

function getSections(): PageSection[] {
  return Array.from(document.querySelectorAll<HTMLElement>('main section')).map((element, index) => {
    const heading = element.querySelector<HTMLElement>('h1, h2, h3')
    const eyebrow = element.querySelector<HTMLElement>('.eyebrow')
    return {
      element,
      index,
      label: getText(heading) || getText(eyebrow) || `Section ${index + 1}`,
    }
  })
}

function getQuoteRange(container: HTMLElement, quote: string, occurrence = 0): Range | null {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      const parent = node.parentElement
      return parent?.closest('script, style, button, input, textarea, select, .page-markup-ui')
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT
    },
  })
  const textNodes: Text[] = []
  let fullText = ''
  let currentNode: Node | null
  while ((currentNode = walker.nextNode())) {
    if (currentNode.textContent) {
      textNodes.push(currentNode as Text)
      fullText += currentNode.textContent
    }
  }

  let start = -1
  let searchFrom = 0
  for (let match = 0; match <= occurrence; match += 1) {
    start = fullText.indexOf(quote, searchFrom)
    if (start < 0) return null
    searchFrom = start + quote.length
  }
  const end = start + quote.length
  let offset = 0
  let startNode: Text | null = null
  let endNode: Text | null = null
  let startOffset = 0
  let endOffset = 0

  for (const textNode of textNodes) {
    const nodeStart = offset
    const nodeEnd = nodeStart + (textNode.textContent?.length ?? 0)
    if (!startNode && start >= nodeStart && start < nodeEnd) {
      startNode = textNode
      startOffset = start - nodeStart
    }
    if (end > nodeStart && end <= nodeEnd) {
      endNode = textNode
      endOffset = end - nodeStart
      break
    }
    offset = nodeEnd
  }

  if (!startNode || !endNode) return null
  const range = document.createRange()
  range.setStart(startNode, startOffset)
  range.setEnd(endNode, endOffset)
  return range
}

function readAnnotations(): { annotations: Annotation[]; guideSeen: boolean; error: string } {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = stored ? JSON.parse(stored) : EMPTY_ANNOTATIONS
    const guideSeen = localStorage.getItem(GUIDE_KEY) === 'seen'
    if (
      !parsed
      || typeof parsed !== 'object'
      || (parsed as StoredAnnotations).version !== 1
      || !Array.isArray((parsed as StoredAnnotations).annotations)
    ) {
      return { annotations: [], guideSeen, error: 'Saved notes could not be read. You can still add notes for this visit.' }
    }
    const annotations = (parsed as StoredAnnotations).annotations
    const valid = annotations.every((annotation: unknown) => {
      if (!annotation || typeof annotation !== 'object') return false
      const item = annotation as Partial<Annotation>
      return typeof item.id === 'string'
        && typeof item.path === 'string'
        && typeof item.pageTitle === 'string'
        && typeof item.sectionIndex === 'number'
        && typeof item.section === 'string'
        && typeof item.quote === 'string'
        && (item.occurrence === undefined || typeof item.occurrence === 'number')
        && (item.visualIndex === undefined || typeof item.visualIndex === 'number')
        && typeof item.comment === 'string'
        && (item.audience === 'private' || item.audience === 'eloisa')
        && (item.kind === undefined || ANNOTATION_KINDS.some((kind) => kind.value === item.kind))
        && (item.markerColor === undefined || MARKER_COLORS.some((color) => color.value === item.markerColor))
        && typeof item.createdAt === 'string'
    })
    return valid
      ? {
          annotations: annotations.map((annotation) => ({
            ...annotation,
            occurrence: annotation.occurrence ?? 0,
            kind: annotation.kind ?? 'note',
            markerColor: annotation.markerColor ?? 'lemon',
          })),
          guideSeen,
          error: '',
        }
      : { annotations: [], guideSeen, error: 'Some saved notes are in an unsupported format. You can add new notes for this visit.' }
  } catch {
    return {
      annotations: [],
      guideSeen: false,
      error: 'This browser blocked local storage. Export your notes before leaving; they may not be saved.',
    }
  }
}

function MarkupHighlights({
  annotations,
  path,
  onOpen,
}: {
  annotations: Annotation[]
  path: string
  onOpen: (annotation: Annotation, rect: DOMRect) => void
}) {
  const [rects, setRects] = useState<HighlightRect[]>([])
  const pageAnnotations = annotations
    .filter((annotation) => annotation.path === path)
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || annotations.indexOf(b) - annotations.indexOf(a))
  const pinNumbers = new Map(pageAnnotations.map((annotation, index) => [annotation.id, index + 1]))

  useEffect(() => {
    let frame = 0
    const update = () => {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(() => {
        const sections = getSections()
        const visibleAnnotations = annotations.filter((annotation) => annotation.path === path)
        const nextRects: HighlightRect[] = []
        visibleAnnotations.forEach((annotation) => {
          const section = sections[annotation.sectionIndex]
          if (!section) return
          const visual = annotation.visualIndex === undefined
            ? null
            : section.element.querySelectorAll<HTMLElement>('figure, .case-cover, .project-image, img, article')[annotation.visualIndex]
          const range = visual ? null : getQuoteRange(section.element, annotation.quote, annotation.occurrence)
          if (!visual && !range) return
          const rangeRects = visual
            ? [visual.getBoundingClientRect()]
            : Array.from(range?.getClientRects() ?? [])
          rangeRects.forEach((rect, index) => {
            if (rect.width > 0 && rect.height > 0) {
              nextRects.push({
                id: annotation.id,
                markerColor: annotation.markerColor,
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height,
                pin: index === 0,
              })
            }
          })
        })
        setRects(nextRects)
      })
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const resizeObserver = new ResizeObserver(update)
    getSections().forEach((section) => resizeObserver.observe(section.element))
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      resizeObserver.disconnect()
    }
  }, [annotations, path])

  return (
    <div className="markup-highlights page-markup-ui" aria-label="Saved annotations">
      {rects.map((rect) => (
        <span
          key={`${rect.id}-${rect.left}-${rect.top}`}
          className="markup-highlight"
          data-marker-color={rect.markerColor}
          style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
        />
      ))}
      {rects.filter((rect) => rect.pin).map((rect) => {
        const annotation = annotations.find((item) => item.id === rect.id)
        if (!annotation) return null
        return (
          <button
            type="button"
            className="markup-pin"
            data-kind={annotation.kind}
            data-marker-color={annotation.markerColor}
            key={`pin-${rect.id}`}
            style={{ left: rect.left - 13, top: rect.top - 13 }}
            onClick={() => onOpen(annotation, new DOMRect(rect.left, rect.top, rect.width, rect.height))}
            aria-label={`Open note: ${annotation.comment}`}
          >
            {pinNumbers.get(rect.id) ?? 1}
          </button>
        )
      })}
    </div>
  )
}

export function PageMarkup() {
  const location = useLocation()
  const navigate = useNavigate()
  const [initialState] = useState(readAnnotations)
  const [annotations, setAnnotations] = useState(initialState.annotations)
  const [storageError, setStorageError] = useState(initialState.error)
  const [guideSeen, setGuideSeen] = useState(initialState.guideSeen)
  const [mode, setMode] = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [pageTitle, setPageTitle] = useState('')
  const [sections, setSections] = useState<PageSection[]>([])
  const [draftQuote, setDraftQuote] = useState('')
  const [draftComment, setDraftComment] = useState('')
  const [audience, setAudience] = useState<Audience>('private')
  const [draftKind, setDraftKind] = useState<AnnotationKind>('question')
  const [draftMarkerColor, setDraftMarkerColor] = useState<MarkerColor>('lemon')
  const [selectionPrompt, setSelectionPrompt] = useState<{ left: number; top: number } | null>(null)
  const [composerPosition, setComposerPosition] = useState({ left: 20, top: 20 })
  const [activeAnnotation, setActiveAnnotation] = useState<{ annotation: Annotation; left: number; top: number } | null>(null)
  const [status, setStatus] = useState('')
  const [printView, setPrintView] = useState<Annotation[] | null>(null)
  const [pendingNavigation, setPendingNavigation] = useState<Annotation | null>(null)
  const modalRef = useRef<HTMLElement>(null)
  const composerRef = useRef<HTMLFormElement>(null)
  const storedSelection = useRef<SelectionAnchor | null>(null)
  const currentPath = location.pathname
  const currentPageTitle = pageTitle || document.title
  const currentAnnotations = annotations.filter((annotation) => annotation.path === currentPath)
  const shareableAnnotations = annotations.filter((annotation) => annotation.audience === 'eloisa')
  const feedbackEmail = localeContent[getLocaleFromPath(currentPath)].copy.email

  const persist = (next: Annotation[]) => {
    setAnnotations(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, annotations: next } satisfies StoredAnnotations))
      setStorageError('')
    } catch {
      setStorageError('Your browser could not save these notes. Print or send them before leaving.')
    }
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPageTitle(getText(document.querySelector<HTMLElement>('main h1')) || document.title)
      setSections(getSections())
      setDraftQuote('')
      setActiveAnnotation(null)
      setSelectionPrompt(null)
      storedSelection.current = null
    })
    return () => window.cancelAnimationFrame(frame)
  }, [currentPath])

  const startDraft = useCallback((selection: SelectionAnchor) => {
    storedSelection.current = selection
    setActiveAnnotation(null)
    setSelectionPrompt(null)
    setDraftQuote(selection.quote)
    setDraftComment('')
    setAudience('private')
    setDraftKind('question')
    setDraftMarkerColor('lemon')
    setComposerPosition({
      left: Math.max(12, Math.min(selection.bounds.left, window.innerWidth - 340)),
      top: Math.max(12, Math.min(selection.bounds.bottom + 12, window.innerHeight - 360)),
    })
  }, [])

  useLayoutEffect(() => {
    if (!draftQuote) return
    const composer = composerRef.current
    if (!composer) return

    const rect = composer.getBoundingClientRect()
    const left = Math.max(12, Math.min(composerPosition.left, window.innerWidth - rect.width - 12))
    const top = Math.max(12, Math.min(composerPosition.top, window.innerHeight - rect.height - 12))
    if (left !== composerPosition.left || top !== composerPosition.top) {
      setComposerPosition({ left, top })
    }
  }, [composerPosition.left, composerPosition.top, draftQuote])

  useEffect(() => {
    const makeAnchor = (
      quote: string,
      sectionElement: Element,
      bounds: DOMRect,
      occurrence: number,
      visualIndex?: number,
    ): SelectionAnchor | null => {
      const sectionIndex = Array.from(document.querySelectorAll('main section')).indexOf(sectionElement)
      if (sectionIndex < 0) return null
      return {
        quote,
        sectionIndex,
        occurrence,
        visualIndex,
        bounds: { left: bounds.left, top: bounds.top, bottom: bounds.bottom },
      }
    }

    const handleSelection = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.page-markup-ui')) return
      const selection = window.getSelection()
      const selectedText = selection?.toString().trim() ?? ''
      const main = document.querySelector('main')
      if (selection?.rangeCount && selectedText && main) {
        const range = selection.getRangeAt(0)
        if (!main.contains(range.commonAncestorContainer)) {
          setSelectionPrompt(null)
          storedSelection.current = null
          return
        }
        const sectionElement = (range.commonAncestorContainer instanceof Element
          ? range.commonAncestorContainer
          : range.commonAncestorContainer.parentElement)?.closest('main section') ?? null
        if (!sectionElement) return
        const beforeRange = document.createRange()
        beforeRange.selectNodeContents(sectionElement)
        beforeRange.setEnd(range.startContainer, range.startOffset)
        const occurrence = beforeRange.toString().split(selectedText).length - 1
        const anchor = makeAnchor(selectedText, sectionElement, range.getBoundingClientRect(), occurrence)
        if (!anchor) return
        if (mode) {
          startDraft(anchor)
        } else {
          storedSelection.current = anchor
          setSelectionPrompt({
            left: Math.max(12, Math.min(anchor.bounds.left, window.innerWidth - 230)),
            top: Math.max(12, Math.min(anchor.bounds.bottom + 10, window.innerHeight - 58)),
          })
        }
        return
      }

      if (!mode) {
        setSelectionPrompt(null)
        storedSelection.current = null
        return
      }

      if (event instanceof PointerEvent && event.target instanceof Element) {
        const visual = event.target.closest<HTMLElement>('main figure, main .case-cover, main .project-image, main img, main article')
        const sectionElement = visual?.closest('main section') ?? null
        if (visual && sectionElement) {
          if (visual.closest('a')) return
          const visualElements = sectionElement.querySelectorAll<HTMLElement>('figure, .case-cover, .project-image, img, article')
          const visualIndex = Array.from(visualElements).indexOf(visual)
          const imageAlt = visual.matches('img')
            ? visual.getAttribute('alt')
            : visual.querySelector('img')?.getAttribute('alt')
          const caption = visual.querySelector('figcaption')?.textContent?.trim()
          const cardTitle = getText(visual.closest('article')?.querySelector<HTMLElement>('h1, h2, h3') ?? null)
          const quote = `Visual detail: ${imageAlt || caption || cardTitle || getText(visual) || 'Portfolio image'}`
          const anchor = makeAnchor(quote, sectionElement, visual.getBoundingClientRect(), 0, visualIndex)
          if (anchor) startDraft(anchor)
        }
      }
    }

    const handleLinkedVisualAnnotation = (event: MouseEvent) => {
      if (!mode || !event.altKey || !(event.target instanceof Element)) return
      if (event.target.closest('.page-markup-ui')) return
      const visual = event.target.closest<HTMLElement>('main figure, main .case-cover, main .project-image, main img, main article')
      const sectionElement = visual?.closest('main section')
      if (!visual || !sectionElement || !visual.closest('a')) return

      const visualElements = sectionElement.querySelectorAll<HTMLElement>('figure, .case-cover, .project-image, img, article')
      const visualIndex = Array.from(visualElements).indexOf(visual)
      const imageAlt = visual.matches('img')
        ? visual.getAttribute('alt')
        : visual.querySelector('img')?.getAttribute('alt')
      const caption = visual.querySelector('figcaption')?.textContent?.trim()
      const cardTitle = getText(visual.closest('article')?.querySelector<HTMLElement>('h1, h2, h3') ?? null)
      const quote = `Visual detail: ${imageAlt || caption || cardTitle || getText(visual) || 'Portfolio image'}`
      const anchor = makeAnchor(quote, sectionElement, visual.getBoundingClientRect(), 0, visualIndex)
      if (!anchor) return

      event.preventDefault()
      event.stopPropagation()
      startDraft(anchor)
    }

    const dismissSelectionPrompt = (event: PointerEvent) => {
      if (mode) return
      if (event.target instanceof Element && event.target.closest('.page-markup-ui')) return
      setSelectionPrompt(null)
      storedSelection.current = null
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || mode) return
      setSelectionPrompt(null)
      storedSelection.current = null
    }

    document.addEventListener('pointerup', handleSelection)
    document.addEventListener('keyup', handleSelection)
    document.addEventListener('click', handleLinkedVisualAnnotation, true)
    document.addEventListener('pointerdown', dismissSelectionPrompt, true)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerup', handleSelection)
      document.removeEventListener('keyup', handleSelection)
      document.removeEventListener('click', handleLinkedVisualAnnotation, true)
      document.removeEventListener('pointerdown', dismissSelectionPrompt, true)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [mode, startDraft])

  useEffect(() => {
    if (!pendingNavigation || pendingNavigation.path !== currentPath) return
    const frame = window.requestAnimationFrame(() => {
      const section = document.querySelectorAll<HTMLElement>('main section')[pendingNavigation.sectionIndex]
      if (section) {
        const visual = pendingNavigation.visualIndex === undefined
          ? null
          : section.querySelectorAll<HTMLElement>('figure, .case-cover, .project-image, img, article')[pendingNavigation.visualIndex]
        const range = visual
          ? null
          : getQuoteRange(section, pendingNavigation.quote, pendingNavigation.occurrence)
        const target = visual ?? range?.commonAncestorContainer.parentElement
        target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        if (range) {
          const selection = window.getSelection()
          selection?.removeAllRanges()
          selection?.addRange(range)
        }
      }
      setPendingNavigation(null)
    })
    return () => window.cancelAnimationFrame(frame)
  }, [currentPath, pendingNavigation])

  useEffect(() => {
    document.documentElement.classList.toggle('markup-mode', mode)
    return () => document.documentElement.classList.remove('markup-mode')
  }, [mode])

  useEffect(() => {
    if (!showGuide && !showNotes) return
    const modal = modalRef.current
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    modal?.querySelector<HTMLElement>('.markup-modal-close')?.focus()
    document.documentElement.classList.add('markup-modal-open')

    const handleModalKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowGuide(false)
        setShowNotes(false)
        return
      }
      if (event.key !== 'Tab' || !modal) return
      const focusable = Array.from(modal.querySelectorAll<HTMLElement>(
        'button:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]',
      ))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleModalKeys)
    return () => {
      document.removeEventListener('keydown', handleModalKeys)
      document.documentElement.classList.remove('markup-modal-open')
      window.requestAnimationFrame(() => {
        if (previousFocus?.isConnected) {
          previousFocus.focus()
        } else {
          document.querySelector<HTMLElement>('.markup-launcher, .markup-toolbar button')?.focus()
        }
      })
    }
  }, [showGuide, showNotes])

  useEffect(() => {
    if (!printView) return
    const handleAfterPrint = () => setPrintView(null)
    window.addEventListener('afterprint', handleAfterPrint)
    const timer = window.setTimeout(() => window.print(), 150)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('afterprint', handleAfterPrint)
    }
  }, [printView])

  const openMarkup = () => {
    setSelectionPrompt(null)
    storedSelection.current = null
    if (!guideSeen) setShowGuide(true)
    else setMode(true)
  }

  const beginMarking = () => {
    setShowGuide(false)
    setGuideSeen(true)
    setSelectionPrompt(null)
    storedSelection.current = null
    try {
      localStorage.setItem(GUIDE_KEY, 'seen')
    } catch {
      setStorageError('The introduction may appear again next time because this browser could not save your preference.')
    }
    setMode(true)
  }

  const saveAnnotation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const selection = storedSelection.current
    const comment = draftComment.trim()
    if (!selection || !comment) return
    const section = sections[selection.sectionIndex]
    const annotation: Annotation = {
      id: crypto.randomUUID(),
      path: currentPath,
      pageTitle: currentPageTitle,
      sectionIndex: selection.sectionIndex,
      section: section?.label ?? 'Portfolio page',
      quote: selection.quote,
      occurrence: selection.occurrence,
      visualIndex: selection.visualIndex,
      comment,
      audience,
      kind: draftKind,
      markerColor: draftMarkerColor,
      createdAt: new Date().toISOString(),
    }
    persist([annotation, ...annotations])
    setDraftQuote('')
    setDraftComment('')
    storedSelection.current = null
    window.getSelection()?.removeAllRanges()
    setStatus(audience === 'eloisa' ? 'Feedback note saved. It will be included when you prepare feedback.' : 'Private note saved on this browser.')
  }

  const openAnnotation = (annotation: Annotation, rect: DOMRect) => {
    setSelectionPrompt(null)
    storedSelection.current = null
    setActiveAnnotation({
      annotation,
      left: Math.max(12, Math.min(rect.left, window.innerWidth - 330)),
      top: Math.max(12, Math.min(rect.bottom + 10, window.innerHeight - 220)),
    })
  }

  const navigateToAnnotation = (annotation: Annotation) => {
    setShowNotes(false)
    setMode(false)
    setDraftQuote('')
    setDraftComment('')
    storedSelection.current = null
    setPendingNavigation(annotation)
    if (annotation.path !== currentPath) navigate(annotation.path)
  }

  const removeAnnotation = (id: string) => {
    persist(annotations.filter((annotation) => annotation.id !== id))
    setActiveAnnotation(null)
  }

  const printAnnotations = (items: Annotation[]) => {
    setPrintView(items)
  }

  const sendFeedback = () => {
    if (!shareableAnnotations.length) {
      setStatus('Mark a note “Feedback for Eloisa” to include it.')
      return
    }
    const body = shareableAnnotations.map((annotation) => (
      `${annotation.pageTitle} / ${annotation.section} · ${getKindLabel(annotation.kind)}\n“${annotation.quote}”\n${annotation.comment}\n${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}${annotation.path}`
    )).join('\n\n')
    const subject = encodeURIComponent('Portfolio feedback')
    const mailBody = encodeURIComponent(body)
    window.location.href = `mailto:${feedbackEmail}?subject=${subject}&body=${mailBody}`
    setStatus('Your email app should open with the selected feedback. Nothing is sent until you press Send.')
  }

  const getPrintItems = () => {
    const items = showNotes ? annotations : currentAnnotations
    printAnnotations(items)
  }

  return (
    <>
      {printView && createPortal(
        <div className="markup-print-report">
          <h1>Page notes</h1>
          {printView.map((annotation) => (
            <article key={annotation.id}>
              <p>{getKindLabel(annotation.kind)} · {annotation.pageTitle} / {annotation.section}</p>
              <blockquote>{annotation.quote}</blockquote>
              <p>{annotation.comment}</p>
            </article>
          ))}
        </div>,
        document.body,
      )}

      <MarkupHighlights annotations={annotations} path={currentPath} onOpen={openAnnotation} />

      {selectionPrompt && !mode && !showGuide && !showNotes && (
        <div
          className="markup-selection-prompt page-markup-ui"
          style={{ left: selectionPrompt.left, top: selectionPrompt.top }}
          role="group"
          aria-label="Add a note to selected text"
        >
          <span aria-hidden="true">✳</span>
          <span>Keep this thought?</span>
          <button
            type="button"
            onClick={() => {
              const selection = storedSelection.current
              if (!selection) return
              setMode(true)
              startDraft(selection)
            }}
          >
            Add a note
          </button>
          <button
            type="button"
            className="markup-selection-dismiss"
            onClick={() => {
              setSelectionPrompt(null)
              storedSelection.current = null
            }}
            aria-label="Dismiss note suggestion"
          >
            ×
          </button>
        </div>
      )}

      {!mode && !showGuide && !showNotes && (
        <button type="button" className="markup-launcher page-markup-ui" onClick={openMarkup} aria-label="Leave a note on this page">
          <span className="markup-launcher-icon" aria-hidden="true">
            <svg viewBox="0 0 44 44" fill="none">
              <path className="markup-launcher-paper" d="M10 6.5 31.7 7l.3 20.7-7.5 8.1-14.8-.5L10 6.5Z" />
              <path className="markup-launcher-lines" d="m15 15 11 .2M15 20l9 .2M15 25l5 .1" />
              <path className="markup-launcher-pencil" d="m25 27.5 8.4-9.2 3.2 3-8.5 9.1-4.1 1.4 1-4.3Z" />
              <path className="markup-launcher-scribble" d="M7 36c3-2.8 5-2.5 7-1" />
            </svg>
          </span>
          <span className="markup-launcher-copy">
            <small>PAGE NOTES</small>
            <strong>Leave a note</strong>
          </span>
          {currentAnnotations.length > 0 && (
            <span className="markup-count" aria-label={`${currentAnnotations.length} notes on this page`}>
              {currentAnnotations.length}
            </span>
          )}
        </button>
      )}

      {mode && (
        <div className="markup-toolbar page-markup-ui" role="toolbar" aria-label="Page markup tools">
          <span className="markup-toolbar-title">PAGE NOTES</span>
          <span className="markup-hint">Select text · Alt/Option-click a linked visual to note it</span>
          <button type="button" onClick={() => {
            setShowNotes(true)
            setMode(false)
            setDraftQuote('')
            setDraftComment('')
            storedSelection.current = null
          }}>All notes <span>{annotations.length}</span></button>
          <button type="button" onClick={() => {
            setMode(false)
            setDraftQuote('')
            setDraftComment('')
            storedSelection.current = null
          }}>Done</button>
        </div>
      )}

      {draftQuote && mode && (
        <form
          ref={composerRef}
          className="markup-composer page-markup-ui"
          style={{ left: composerPosition.left, top: composerPosition.top }}
          onSubmit={saveAnnotation}
        >
          <div className="markup-composer-title">
            <strong>New note</strong>
            <button type="button" onClick={() => { setDraftQuote(''); storedSelection.current = null }}>×</button>
          </div>
          <blockquote>{draftQuote}</blockquote>
          <fieldset className="markup-kind-picker">
            <legend>Tag this note</legend>
            <div>
              {ANNOTATION_KINDS.map((kind) => (
                <button
                  type="button"
                  key={kind.value}
                  className="markup-kind-option"
                  data-kind={kind.value}
                  aria-pressed={draftKind === kind.value}
                  onClick={() => setDraftKind(kind.value)}
                >
                  <span aria-hidden="true">{kind.mark}</span>
                  {kind.label}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="markup-color-picker">
            <legend>Marker color</legend>
            <div>
              {MARKER_COLORS.map((color) => (
                <button
                  type="button"
                  key={color.value}
                  className="markup-color-option"
                  data-marker-color={color.value}
                  aria-label={`${color.label} marker`}
                  aria-pressed={draftMarkerColor === color.value}
                  title={color.label}
                  onClick={() => setDraftMarkerColor(color.value)}
                >
                  {draftMarkerColor === color.value && <span aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          </fieldset>
          <textarea
            autoFocus
            value={draftComment}
            onChange={(event) => setDraftComment(event.target.value)}
            placeholder="Add your comment…"
            rows={3}
            maxLength={1000}
          />
          <fieldset className="markup-audience-picker">
            <legend>Visibility</legend>
            <div role="group" aria-label="Choose who can see this note">
              <button
                type="button"
                className="markup-audience-option"
                data-audience="private"
                aria-pressed={audience === 'private'}
                onClick={() => setAudience('private')}
              >
                <span aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none">
                    <rect x="3.5" y="7" width="9" height="7" rx="1.5" />
                    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                  </svg>
                </span>
                Only for me
              </button>
              <button
                type="button"
                className="markup-audience-option"
                data-audience="eloisa"
                aria-pressed={audience === 'eloisa'}
                onClick={() => setAudience('eloisa')}
              >
                <span aria-hidden="true">↗</span>
                Share with Eloisa
              </button>
            </div>
          </fieldset>
          <div className="markup-composer-actions">
            <span>{draftComment.length}/1000</span>
            <button type="submit" disabled={!draftComment.trim()}>Pin note</button>
          </div>
        </form>
      )}

      {activeAnnotation && (
        <div className="markup-popover page-markup-ui" style={{ left: activeAnnotation.left, top: activeAnnotation.top }}>
          <button type="button" className="markup-popover-close" onClick={() => setActiveAnnotation(null)} aria-label="Close note">×</button>
          <div className="markup-note-meta">
            <p className="markup-context">{activeAnnotation.annotation.pageTitle} / {activeAnnotation.annotation.section}</p>
            <span className="markup-kind-tag" data-kind={activeAnnotation.annotation.kind}>{getKindLabel(activeAnnotation.annotation.kind)}</span>
            <span className={`markup-audience-tag ${activeAnnotation.annotation.audience}`}>
              {activeAnnotation.annotation.audience === 'eloisa' ? 'For Eloisa' : 'Private'}
            </span>
          </div>
          <blockquote>{activeAnnotation.annotation.quote}</blockquote>
          <p>{activeAnnotation.annotation.comment}</p>
          <footer>
            <button type="button" onClick={() => removeAnnotation(activeAnnotation.annotation.id)}>Delete</button>
          </footer>
        </div>
      )}

      {(showGuide || showNotes) && (
        <div className="markup-modal-wrap page-markup-ui">
          <button className="markup-scrim" type="button" aria-label="Close page notes" onClick={() => { setShowGuide(false); setShowNotes(false) }} />
          {showGuide ? (
            <section ref={modalRef} className="markup-guide" role="dialog" aria-modal="true" aria-labelledby="markup-guide-title">
              <button type="button" className="markup-modal-close" onClick={() => setShowGuide(false)} aria-label="Close guide">×</button>
              <p className="markup-eyebrow">PAGE NOTES</p>
              <h2 id="markup-guide-title">Mark what matters.</h2>
              <ol>
                <li>Select text or click an unlinked visual. Hold Alt/Option to note a linked visual.</li>
                <li>Write a comment, then save it privately or as feedback for Eloisa.</li>
                <li>Revisit, print, or send only the feedback you choose.</li>
              </ol>
              <div className="markup-privacy">
                <strong>Your notes stay in this browser.</strong>
                <p>Feedback opens in your email app for you to review and send. Nothing is uploaded.</p>
              </div>
              <button type="button" className="markup-primary" onClick={beginMarking}>Start marking</button>
            </section>
          ) : (
            <section ref={modalRef} className="markup-notes-modal" role="dialog" aria-modal="true" aria-labelledby="markup-notes-title">
              <header>
                <div>
                  <p className="markup-eyebrow">PAGE NOTES</p>
                  <h2 id="markup-notes-title">Your notes</h2>
                </div>
                <button type="button" className="markup-modal-close" onClick={() => setShowNotes(false)} aria-label="Close notes">×</button>
              </header>
              {storageError && <p className="markup-error" role="status">{storageError}</p>}
              {annotations.length === 0 ? (
                <p className="markup-empty">No notes yet. Select a passage or project visual to start.</p>
              ) : (
                <ol className="markup-note-list">
                  {annotations.map((annotation) => (
                    <li key={annotation.id}>
                      <div className="markup-note-body">
                        <div className="markup-note-heading">
                          <span className="markup-note-location">
                            <strong>{getAnnotationPageLabel(annotation)}</strong>
                            {annotation.section !== annotation.pageTitle && <small>{annotation.section}</small>}
                          </span>
                          <span className="markup-note-meta">
                            <span
                              className="markup-note-color"
                              data-marker-color={annotation.markerColor}
                              aria-label={`${MARKER_COLORS.find((color) => color.value === annotation.markerColor)?.label ?? 'Lemon'} marker`}
                            />
                            <span className="markup-kind-tag" data-kind={annotation.kind}>{getKindLabel(annotation.kind)}</span>
                            <span className={`markup-audience-tag ${annotation.audience}`}>
                              {annotation.audience === 'eloisa' ? 'For Eloisa' : 'Private'}
                            </span>
                          </span>
                        </div>
                        <q>{annotation.quote}</q>
                        <p>{annotation.comment}</p>
                      </div>
                      <div className="markup-note-actions">
                        <button
                          type="button"
                          className="markup-note-open"
                          onClick={() => navigateToAnnotation(annotation)}
                          aria-label={`See note on ${getAnnotationPageLabel(annotation)}`}
                        >
                          See note <span aria-hidden="true">↗</span>
                        </button>
                        <button type="button" className="markup-delete" onClick={() => removeAnnotation(annotation.id)} aria-label="Delete this note">Delete</button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {storageError && <p className="markup-error">{storageError}</p>}
              {status && <p className="markup-status" role="status">{status}</p>}
              <footer className="markup-notes-actions">
                <button type="button" onClick={getPrintItems} disabled={!annotations.length}>Print notes</button>
                <button type="button" className="markup-feedback-action" onClick={sendFeedback} disabled={!shareableAnnotations.length}>Email feedback ({shareableAnnotations.length})</button>
                <button type="button" onClick={() => {
                  if (window.confirm('Delete all page notes saved in this browser?')) persist([])
                }} disabled={!annotations.length}>Delete all notes</button>
              </footer>
              {annotations.length > 0 && (
                <p className="markup-email-note">Email feedback includes notes marked “Share with Eloisa” only. Your email app opens so you can review and send it.</p>
              )}
            </section>
          )}
        </div>
      )}

      {status && !showNotes && <span className="sr-only" role="status">{status}</span>}
      {storageError && !showNotes && <span className="sr-only" role="status">{storageError}</span>}
    </>
  )
}
