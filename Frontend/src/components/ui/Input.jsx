import { forwardRef } from 'react';

const Input = forwardRef(({ className = '', ...props }, ref) => (
  <input
    ref={ref}
    className={`h-[52px] w-full rounded-[10px] border border-[#DFE3EF] bg-white px-4 text-[16px] text-[#12182D] placeholder:text-[#65718B] transition-colors duration-150 hover:border-[#BBC3D6] focus:border-[#3548E4] focus:outline-none focus:ring-2 focus:ring-[#3548E4]/20 disabled:cursor-not-allowed disabled:bg-[#EFF1F8] disabled:text-[#56617A] ${className}`}
    {...props}
  />
));

Input.displayName = 'Input';

export default Input;
