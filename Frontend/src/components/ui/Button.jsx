const VARIANT_CLASSES = {
  primary:
    'bg-accent text-white border border-accent hover:bg-accent-hover hover:border-accent-hover focus-visible:outline-accent',
  dark:
    'bg-ink text-white border border-ink hover:bg-ink-secondary hover:border-ink-secondary focus-visible:outline-ink',
  secondary:
    'bg-white text-ink border border-line hover:bg-subtle hover:border-line-strong focus-visible:outline-accent',
  accent:
    'bg-accent text-white border border-accent hover:bg-accent-hover hover:border-accent-hover focus-visible:outline-accent',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-subtle hover:text-ink focus-visible:outline-accent',
  danger:
    'bg-danger text-white border border-danger hover:bg-[#9D1F31] hover:border-[#9D1F31] focus-visible:outline-danger',
};

const SIZE_CLASSES = {
  sm: 'min-h-[36px] h-9 px-3 text-[13px] gap-1.5 rounded-[10px]',
  md: 'min-h-[44px] h-11 px-4 text-[14px] gap-2 rounded-[10px]',
  lg: 'min-h-[52px] h-[52px] px-5 text-[15px] gap-2 rounded-[10px]',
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
    className={`inline-flex shrink-0 cursor-pointer items-center justify-center font-display font-bold leading-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    {...props}
  >
    {children}
  </button>
);

export default Button;
