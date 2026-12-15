const tones = {
  teal: 'bg-[#effaff] text-[#2c718f]',
  sand: 'bg-[#f5f4f9] text-[#4a4a55]',
  green: 'bg-[#edfaf5] text-[#2f7d63]',
  red: 'bg-[#f8f0f0] text-[#a14646]',
}

export default function Badge({ children, tone = 'sand' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
