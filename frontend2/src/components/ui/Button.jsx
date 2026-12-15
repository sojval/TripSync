const variants = {
  primary:
    'border border-transparent bg-[#111] text-white hover:bg-[#303039]',
  secondary:
    'border border-[#ededf1] bg-white text-[#17171c] hover:bg-[#f5f4f9]',
  ghost:
    'border border-transparent bg-transparent text-[#4d4d58] hover:bg-[#f5f4f9] hover:text-[#111]',
  danger:
    'border border-[#f0eef5] bg-[#f8f8fb] text-[#a14646] hover:bg-[#f3ecec]',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
