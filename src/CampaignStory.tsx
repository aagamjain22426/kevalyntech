import { useRef, useState, type CSSProperties } from 'react'
import { ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { type Campaign } from './campaigns'
import { services } from './catalogue'

export function CampaignStory({
  campaign,
  featured,
  number,
}: {
  campaign: Campaign
  featured: boolean
  number: string
}) {
  const { id, title, icon: Icon, tint, accent, reports } = campaign
  const [ads, store] = reports
  const [selected, setSelected] = useState<typeof ads | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const Heading = featured ? 'h3' : 'h2'
  const image = (report: typeof ads) =>
    '/work/reports/' + id + (report === ads ? '-meta.png' : '-store.png')
  function openReports() {
    setSelected(ads)
    viewer.current?.showModal()
  }

  return (
    <article className="work-story campaign-story">
      <button
        className="work-art campaign-art"
        aria-haspopup="dialog"
        style={{ '--tint': tint, '--accent': accent } as CSSProperties}
        onClick={openReports}
      >
        <span className="sr-only">View {title} campaign results</span>
        <span className="campaign-source">
          <Icon /> Meta Ads
        </span>
        <span className="work-expand">
          <Expand size={17} />
        </span>
        <span className="campaign-highlights">
          {ads.metrics.slice(0, 2).map(([value, label]) => (
            <span key={label}>
              <strong>{value}</strong>
              {label}
            </span>
          ))}
        </span>
        <span className="campaign-sheet">
          <img src={image(ads)} alt="" loading="lazy" />
        </span>
      </button>
      <div className="work-copy">
        <div className="work-sector">
          <span>{number}</span>
          {campaign.sector}
        </div>
        <Heading>{title}</Heading>
        <div className="work-tags">
          <span>{services[1].name}</span>
          <span>{campaign.focus}</span>
        </div>
        <p>{campaign.summary}</p>
        <div className="campaign-credit">
          Independent work by <strong>Akatva Jain</strong>, Kevalyn partner
        </div>
        <button className="text-link" aria-haspopup="dialog" onClick={openReports}>
          {store ? 'View campaign reports' : 'View campaign report'} <ArrowRight />
        </button>
      </div>
      <dialog
        className="work-view campaign-view"
        ref={viewer}
        aria-label={title + ' campaign results'}
        onClose={() => setSelected(null)}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close()
        }}
      >
        <div>
          <div className="view-actions">
            <strong>{title}</strong>
            <button aria-label="Close campaign results" onClick={() => viewer.current?.close()}>
              <X size={21} />
            </button>
          </div>
          {selected && (
            <div className="report-body">
              {store ? (
                <div className="work-filters" role="group" aria-label="Select report">
                  {[ads, store].map((report) => (
                    <button
                      key={report.label}
                      aria-pressed={report === selected}
                      onClick={() => setSelected(report)}
                    >
                      {report.label}
                    </button>
                  ))}
                </div>
              ) : (
                <strong>Meta Ads</strong>
              )}
              <div aria-live="polite">
                <dl>
                  {selected.metrics.map(([value, label]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <p>{selected.context}</p>
                <a
                  href={image(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={'Open full size ' + selected.label + ' report in a new tab'}
                >
                  <img
                    key={selected.label}
                    src={image(selected)}
                    alt={title + ' · ' + selected.label + ' dashboard'}
                  />
                  <span>
                    Open full size <ArrowUpRight size={17} />
                  </span>
                </a>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </article>
  )
}
