import { forwardRef } from 'react';

const Input = forwardRef(({ className = '', ...props }, ref) => (
  <input
    ref={ref}
    className={`h-10 w-full rounded-[8px] border border-[#E5E5E0] bg-white px-3.5 text-sm text-[#0D0D0D] placeholder:text-[#8C8C85] transition-colors duration-150 hover:border-[#D1D1CA] focus:border-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F766E]/15 disabled:cursor-not-allowed disabled:bg-[#F4F4F2] disabled:text-[#6B6B65] ${className}`}
    {...props}
  />
));

Input.displayName = 'Input';

export default Input;
