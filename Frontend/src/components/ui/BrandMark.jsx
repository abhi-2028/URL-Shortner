const BrandMark = ({ inverted = false, showWordmark = true, size = 'md', className = '' }) => {
  const boxSize = size === 'sm' ? 'h-8 w-8 rounded-[8px]' : 'h-[38px] w-[38px] rounded-[10px]';
  const letterSize = size === 'sm' ? 'text-[17px]' : 'text-[20px]';
  const dotSize = size === 'sm' ? 'h-[4px] w-[4px]' : 'h-[5px] w-[5px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`relative inline-flex shrink-0 items-center justify-center font-display font-bold tracking-[-0.06em] transition-colors duration-150 ${boxSize} ${
          inverted ? 'bg-white text-ink' : 'bg-ink text-white'
        }`}
        aria-hidden="true"
      >
        <span className={`-translate-x-[2px] -translate-y-[1px] leading-none ${letterSize}`}>
          s
        </span>
        <span
          className={`absolute rounded-full ${
            size === 'sm' ? 'bottom-[7px] right-[6px]' : 'bottom-[8px] right-[7px]'
          } ${dotSize} ${inverted ? 'bg-accent' : 'bg-accent-bright'}`}
        />
      </span>
      {showWordmark && (
        <span
          className={`font-display text-[19px] font-bold lowercase leading-none tracking-[-0.04em] ${
            inverted ? 'text-white' : 'text-ink'
          }`}
        >
          shortli
        </span>
      )}
    </span>
  );
};

export default BrandMark;
