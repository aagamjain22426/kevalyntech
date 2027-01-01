import { useRef, useState } from 'react'
import {
  Bell, Check, Expand, FileText, HardHat, House, ReceiptText, Store, Users, X, type LucideIcon,
} from 'lucide-react'
import './designmate.css'

function Lamp() {
  return (
    <svg className="dm-lamp" viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <rect width="100" height="100" rx="29" fill="#ffb909" />
      <path d="M48.7 0h2.6v39h-2.6z" fill="#111112" />
      <circle cx="50" cy="67" r="19.5" fill="#fff7d8" />
      <path d="M12 69C15 46 31 32 50 32S85 46 88 69Z" fill="#111112" />
    </svg>
  )
}

type View = {
  label: string
  icon: LucideIcon
  title: string
  metric: string
  caption: string
  rows: [LucideIcon, string, string][]
}

const views: View[] = [
  {
    label: 'Home', icon: House, title: 'Studio overview', metric: '03', caption: 'Open requests',
    rows: [[Check, 'Lighting plan', 'Complete'], [FileText, 'Oak finishes', 'In review']],
  },
  {
    label: 'Team', icon: Users, title: 'Project team', metric: '08', caption: 'Team members',
    rows: [[HardHat, 'Supervisors', '02'], [Store, 'Vendors', '06']],
  },
  {
    label: 'Billing', icon: ReceiptText, title: 'Studio billing', metric: '05', caption: 'Documents',
    rows: [[FileText, 'Quotations', '03'], [ReceiptText, 'Invoices', '02']],
  },
]

function Screen({ view }: { view: View }) {
  return (
    <span className="dm-screen">
      <span className="dm-top"><Lamp />DesignMate<Bell aria-hidden="true" /></span>
      <span className="dm-kicker">Sample workspace</span>
      <strong>{view.title}</strong>
      <span className="dm-scene">
        <b>{view.metric}</b>{view.caption}
      </span>
      <span className="dm-counts">
        <span><b>1</b>New</span>
        <span><b>1</b>Assigned</span>
        <span><b>1</b>Active</span>
        <span><b>4</b>Done</span>
      </span>
      <span className="dm-subtitle">{view === views[0] ? 'Recent activity' : view.label}</span>
      <span className="dm-lines">
        {view.rows.map(([Icon, label, value]) => (
          <span key={label}><Icon aria-hidden="true" /><b>{label}</b><small>{value}</small></span>
        ))}
      </span>
      <span className="dm-nav" aria-hidden="true">
        {views.map(({ label, icon: Icon }) => (
          <span key={label} className={view.label === label ? 'is-active' : ''}><Icon /></span>
        ))}
      </span>
    </span>
  )
}

export function DesignMateArt() {
  const [view, setView] = useState(views[0])
  const viewer = useRef<HTMLDialogElement>(null)
  const choices = (
    <div className="dm-switch" role="group" aria-label="Choose DesignMate screen">
      {views.map((item) => (
        <button key={item.label} aria-pressed={item === view} onClick={() => setView(item)}>
          {item.label}
        </button>
      ))}
    </div>
  )
  return (
    <div className="work-art designmate">
      <div className="dm-brand">
        <Lamp />
        <strong>DesignMate</strong>
        <span>App preview</span>
      </div>
      {choices}
      <div className="dm-device">
        <Screen view={view} />
        <button
          className="dm-open"
          aria-haspopup="dialog"
          aria-label={'Enlarge DesignMate ' + view.label + ' preview'}
          onClick={() => viewer.current?.showModal()}
        >
          <span className="dm-expand"><Expand size={16} aria-hidden="true" /></span>
        </button>
      </div>
      <dialog
        className="dm-viewer"
        ref={viewer}
        aria-label="DesignMate app preview"
        onClick={(event) => {
          if (event.target === viewer.current) viewer.current.close()
        }}
      >
        <div>
          <div className="dm-tools">
            {choices}
            <button aria-label="Close DesignMate preview" onClick={() => viewer.current?.close()}>
              <X size={20} />
            </button>
          </div>
          <div aria-live="polite"><Screen view={view} /></div>
        </div>
      </dialog>
    </div>
  )
}
