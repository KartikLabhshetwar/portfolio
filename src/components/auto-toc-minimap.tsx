"use client"

import { useEffect, useRef, useState } from "react"
import { HookSidebar, type HookSidebarItem } from "@/components/ui/hook-sidebar"

const REVEAL_MARGIN = 56

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-")

/**
 * Builds the scroll minimap from the page's own headings at runtime, so the same
 * tick indicator drops into every page via the layout. `selector` chooses which
 * headings become ticks (section h2s by default; prose/cards per page).
 */
export function AutoTOCMinimap({ selector = "main h2" }: { selector?: string }) {
  const [items, setItems] = useState<HookSidebarItem[]>([])
  const [active, setActive] = useState(0)
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>(selector))
      .filter((el) => (el.textContent ?? "").trim())
    setItems(headings.map((el) => {
      if (!el.id) el.id = slugify(el.textContent!) || el.tagName.toLowerCase()
      return { label: el.textContent!.trim(), href: `#${el.id}` }
    }))

    const update = () => {
      const threshold = window.innerHeight * 0.28
      const next = headings.findLastIndex((heading) => heading.getBoundingClientRect().top <= threshold)
      setActive(Math.max(0, next))
    }
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [selector])

  useEffect(() => {
    const keepActiveVisible = () => {
      const nav = navRef.current
      const link = nav?.querySelector('[data-active="true"]')
      if (!nav || !link) return
      nav.style.overscrollBehaviorY = nav.scrollHeight > nav.clientHeight ? "contain" : "auto"
      const view = nav.getBoundingClientRect()
      const row = link.getBoundingClientRect()
      const above = row.top - view.top - REVEAL_MARGIN
      const below = row.bottom - view.bottom + REVEAL_MARGIN
      if (above < 0) nav.scrollTop += above
      else if (below > 0) nav.scrollTop += below
    }
    keepActiveVisible()
    addEventListener("resize", keepActiveVisible)
    return () => removeEventListener("resize", keepActiveVisible)
  }, [items, active])

  // ponytail: need 2+ sections to make a sidebar useful.
  if (items.length < 2) return null
  return (
    <HookSidebar
      ref={navRef}
      items={items}
      value={active}
      label="On this page"
      color="var(--signal)"
      className="-m-1.5 max-h-[calc(100svh-1rem)] w-59 overflow-y-auto p-1.5"
    />
  )
}
