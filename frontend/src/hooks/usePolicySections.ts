import { useEffect, useRef, useState } from 'react'
import { breakpoints } from '../config/site'
import { policyLinks } from '../data/navigation'

const SECTION_HASHES = new Set(policyLinks.map((link) => link.href))
const FIRST_SECTION = policyLinks[0].href

/** a section counts as "being read" once its top passes this line (px from the top, or 30% of the page) */
const READ_LINE_MAX_PX = 170
const READ_LINE_SHARE = 0.3
/** gap left above a section when jumping to it */
const JUMP_GAP_PX = 24
/** on narrow screens the side list becomes a bar at the top: leave its height plus this */
const JUMP_GAP_UNDER_BAR_PX = 16
/** within this many px of the bottom counts as "at the end" */
const BOTTOM_SLACK_PX = 4

const NARROW_QUERY = `(max-width:${breakpoints.tablet}px)`

/**
 * The policies page: jumps to the section in the address (#terms, #shipping…)
 * and tracks which section is being read, for the side list.
 * Sections mark themselves with data-h="#terms" etc.
 */
export function usePolicySections(hash: string) {
  const pageRef = useRef<HTMLElement>(null)
  const tocRef = useRef<HTMLElement>(null)
  const sectionHash = SECTION_HASHES.has(hash) ? hash : null
  const [active, setActive] = useState(sectionHash ?? FIRST_SECTION)

  // a new address: that section is current straight away
  const [lastHash, setLastHash] = useState(hash)
  if (hash !== lastHash) {
    setLastHash(hash)
    if (sectionHash) setActive(sectionHash)
  }

  // jump to the section (or the top for #policies)
  useEffect(() => {
    const page = pageRef.current
    if (!page) return
    const target = sectionHash ? page.querySelector<HTMLElement>(`[data-h="${sectionHash}"]`) : null
    const toc = tocRef.current
    const gap = toc && window.matchMedia(NARROW_QUERY).matches ? toc.offsetHeight + JUMP_GAP_UNDER_BAR_PX : JUMP_GAP_PX
    page.scrollTop = target
      ? target.getBoundingClientRect().top - page.getBoundingClientRect().top + page.scrollTop - gap
      : 0
  }, [sectionHash, hash])

  // while scrolling: the last section whose top has passed the reading line
  useEffect(() => {
    const page = pageRef.current
    if (!page) return
    let ticking = false

    const update = () => {
      const sections = Array.from(page.querySelectorAll<HTMLElement>('[data-h]'))
      if (!sections.length) return
      const line = page.getBoundingClientRect().top + Math.min(READ_LINE_MAX_PX, page.clientHeight * READ_LINE_SHARE)
      let current = sections[0]
      for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section
      if (page.scrollTop + page.clientHeight >= page.scrollHeight - BOTTOM_SLACK_PX) {
        current = sections[sections.length - 1]
      }
      setActive(current.dataset.h ?? FIRST_SECTION)
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        ticking = false
        update()
      })
    }

    page.addEventListener('scroll', onScroll, { passive: true })
    return () => page.removeEventListener('scroll', onScroll)
  }, [])

  return { pageRef, tocRef, active }
}
