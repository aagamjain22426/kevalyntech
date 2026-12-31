import { useState } from 'react'
import { DraftingCompass, FileText, HardHat, ReceiptText, Store } from 'lucide-react'
import './designmate.css'

const panels = [
  {
    label: 'Team',
    items: [
      { label: 'Supervisors', icon: HardHat },
      { label: 'Vendors', icon: Store },
    ],
  },
  {
    label: 'Billing',
    items: [
      { label: 'Quotations', icon: FileText },
      { label: 'Invoices', icon: ReceiptText },
    ],
  },
]

// An original architectural drawing and a feature illustration, without customer records.
export function DesignMateArt() {
  const [panel, setPanel] = useState(panels[0])
  return (
    <div className="work-art designmate">
      <svg
        className="studio-plan"
        viewBox="0 0 360 252"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <g opacity=".6" strokeDasharray="4 4">
          <path d="M27 12v180M120 10v223M260 18v175M333 36v186M5 127 330 8M8 150l260 96M15 70l331 120" />
        </g>
        <path
          opacity=".7"
          d="M12 182 117 222l226-84M8 190l9-16m95 55 9-16m217-67 9-16M6 77l112-42 74 27"
        />
        <g strokeWidth="1.5">
          <path fill="#2351b7" d="m28 163 126 47 172-64V88l-137-43L28 106Z" />
          <path fill="#396bce" d="m28 163 126 47v-56l-126-48Z" />
          <path
            fill="#113895"
            d="m39 161 103 38v-42L39 119Zm128 41 98-37v-44l-98 37Zm107-40 39-15v-44l-39 15Z"
          />
          <path d="M74 132v42m35-29v42m91-41v43m32-56v44m62-67v44M39 128l103 38m25 2 98-37m9-3 39-15" />
          <path fill="#84affb" d="m17 101 137 51 181-67-137-51Z" />
          <path fill="#3466c9" d="m17 101 137 51v8L17 109Zm137 51 181-67v8l-181 67Z" />
          <path fill="#1d4aaf" d="m67 104 105 39 123-46V45L190 8 67 54Z" />
          <path fill="#3a70cb" d="m67 104 105 39V94L67 54Z" />
          <path fill="#092e82" d="m84 104 75 28V96L84 68Zm101 0v26l91-34V69Z" />
          <path d="M109 78v36m25-27v36m76-28v25m32-37v25" />
          <path fill="#96bcff" d="m55 49 117 44 133-50L189 1Z" />
          <path fill="#4677d5" d="m55 49 117 44v8L55 57Zm117 44 133-50v8l-133 50Z" />
          <path stroke="#315bac" d="m77 49 95 35 110-41-93-34Z" />
          <path d="m28 163 126 47 172-64v6l-172 64-126-47Z" fill="#5180da" />
        </g>
      </svg>
      <span className="plan-label">App illustration</span>
      <div className="plan-switch" role="group" aria-label="Explore DesignMate features">
        {panels.map((p) => (
          <button key={p.label} aria-pressed={p === panel} onClick={() => setPanel(p)}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="plan-phone">
        <div className="plan-screen">
          <DraftingCompass aria-hidden="true" />
          <strong>DesignMate</strong>
          <div aria-live="polite">
            <div key={panel.label} className="plan-features">
              {panel.items.map(({ label, icon: Icon }) => (
                <span key={label}>
                  <Icon aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
