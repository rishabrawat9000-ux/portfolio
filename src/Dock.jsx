import { useMemo, useState } from 'react'
import './Dock.css'

export default function Dock({ items = [], baseItemSize = 52, magnification = 72, distance = 180, panelHeight = 72, gap = 10, roundness = .5, accentColor = '#e10600' }) {
  const [pointer, setPointer] = useState(null)
  const [focused, setFocused] = useState(-1)
  const [bouncing, setBouncing] = useState(-1)
  const spans = useMemo(() => items.map(item => item.separator ? 1 : baseItemSize), [items, baseItemSize])
  const centers = useMemo(() => spans.map((span, index) => spans.slice(0, index).reduce((total, width) => total + width + gap, 0) + span / 2), [spans, gap])
  const scaleFor = index => { const reach = pointer === null ? 2 : Math.abs(pointer - centers[index]) / distance; return 1 + (magnification / baseItemSize - 1) * (reach < 1 ? Math.cos(reach * Math.PI / 2) ** 2 : 0) }
  return <div className="dock" role="toolbar" aria-label="Footer links" style={{ '--dock-base': `${baseItemSize}px`, '--dock-height': `${panelHeight}px`, '--dock-gap': `${gap}px`, '--dock-round': roundness, '--dock-accent': accentColor }} onPointerMove={event => setPointer(event.clientX - event.currentTarget.getBoundingClientRect().left)} onPointerLeave={() => setPointer(null)}>
    {items.map((item, index) => item.separator ? <span className="dock-separator" key={`separator-${index}`} aria-hidden="true" /> : <button key={item.label} type="button" className="dock-item" aria-label={item.label} onFocus={() => setFocused(index)} onBlur={() => setFocused(-1)} onClick={() => { setBouncing(index); window.setTimeout(() => setBouncing(-1), 420); item.onClick?.() }} style={{ width: baseItemSize, height: baseItemSize }}><span className={`dock-tile ${bouncing === index ? 'dock-tile--bounce' : ''}`} style={{ transform: `scale(${scaleFor(index)})` }}>{item.icon}</span><span className={`dock-label ${focused === index ? 'dock-label--visible' : ''}`}>{item.label}</span></button>)}
  </div>
}
