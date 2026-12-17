// NEXORA IA — logótipo: velas japonesas
export default function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className="brand-mark" aria-hidden="true">
      <path d="M6 9v16" stroke="#f6465d" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="3" y="13" width="6" height="8" rx="1" fill="#f6465d" />
      <path d="M14 6v16" stroke="#0ecb81" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="11" y="9" width="6" height="10" rx="1" fill="#0ecb81" />
      <path d="M22 2v18" stroke="#0ecb81" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="19" y="5" width="6" height="11" rx="1" fill="#0ecb81" />
    </svg>
  )
}
