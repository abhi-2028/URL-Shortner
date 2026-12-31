const BrandMark = ({ inverted = false, showWordmark = true, size = 'md', className = '' }) => {
  const boxSize = size === 'sm' ? 'h-7 w-7 rounded-[7px]' : 'h-[38px] w-[38px] rounded-[9px]';
  const letterSize = size === 'sm' ? 'text-[14px]' : 'text-[16px]';
  const dotSize = size === 'sm' ? 'h-[3.5px] w-[3.5px]' : 'h-[5px] w-[5px]';

  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`}>
      <span
        className={`relative inline-flex shrink-0 items-center justify-center border font-bold tracking-[-0.06em] transition ${boxSize} ${
          inverted
            ? 'border-white/15 bg-white text-[#12182D]'
            : 'border-[#12182D]/10 bg-[#12182D] text-white'
        }`}
        aria-hidden="true"
      >
        <span className={`-translate-x-[1.5px] -translate-y-[0.5px] leading-none ${letterSize}`}>
          s
        </span>
        <span
          className={`rounded-full translate-y-[4px] -translate-x-[0.5px] ${dotSize} ${
            inverted ? 'bg-[#3548E4]' : 'bg-[#D2F756]'
          }`}
        />
      </span>
      {showWordmark && (
        <span
          className={`text-[17px] font-bold lowercase leading-none tracking-[-0.04em] ${
            inverted ? 'text-white' : 'text-[#0D0D0D]'
          }`}
        >
          shortli
        </span>
      )}
    </span>
  );
};

export default BrandMark;
