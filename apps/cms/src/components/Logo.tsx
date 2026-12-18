/** Admin panel branding: the gold star of She & Success Business Awards, on black. */
const Mark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    <rect width="64" height="64" rx="10" fill="#070806" />
    <path d="M32 11l5.6 12.9L52 25.2 41 34.6l3.4 14.4L32 41.3 19.6 49 23 34.6 12 25.2l14.4-1.3z" fill="#C1911A" />
  </svg>
)

export const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <Mark size={48} />
    <div style={{ lineHeight: 1.2 }}>
      <div style={{ fontWeight: 700, fontSize: 20 }}>She &amp; Success Awards CMS</div>
      <div style={{ fontSize: 13, opacity: 0.7 }}>She &amp; Success Business Awards</div>
    </div>
  </div>
)

export const Icon = () => <Mark size={28} />
