const VARIANT_CLASSES = {
  primary:
    'bg-[#3548E4] text-white border border-[#3548E4] hover:bg-[#2636BD] hover:border-[#2636BD] focus-visible:ring-[#3548E4]/30 shadow-[0_1px_2px_rgba(53,72,228,0.18)]',
  secondary:
    'bg-white text-[#0D0D0D] border border-[#E5E5E0] hover:bg-[#F4F4F2] hover:border-[#D1D1CA] focus-visible:ring-[#0D0D0D]/15',
  accent:
    'bg-[#0F766E] text-white border border-[#0F766E] hover:bg-[#0D5F59] hover:border-[#0D5F59] focus-visible:ring-[#0F766E]/30 shadow-[0_1px_2px_rgba(15,118,110,0.18)]',
  ghost:
    'bg-transparent text-[#3F3F3B] border border-transparent hover:bg-[#F4F4F2] hover:text-[#0D0D0D] focus-visible:ring-[#0D0D0D]/15',
  danger:
    'bg-[#BA273B] text-white border border-[#BA273B] hover:bg-[#9D1F31] hover:border-[#9D1F31] focus-visible:ring-[#BA273B]/25',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-[7px]',
  md: 'h-10 px-4 text-sm gap-2 rounded-[8px]',
  lg: 'h-11 px-5 text-sm gap-2 rounded-[8px]',
};

const Button = ({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) => (
  <button
    type={type}
    className={`inline-flex shrink-0 cursor-pointer items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    {...props}
  >
    {children}
  </button>
);

export default Button;
