import { forwardRef } from 'react';

const Input = forwardRef(({ className = '', ...props }, ref) => (
  <input
    ref={ref}
    className={`h-[52px] w-full rounded-[10px] border border-line bg-white px-4 text-[16px] text-ink placeholder:text-ink-subtle transition-colors duration-150 hover:border-line-strong focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent/25 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-ink-muted ${className}`}
    {...props}
  />
));

Input.displayName = 'Input';

export default Input;
