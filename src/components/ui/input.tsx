// Adapted from shadcn/ui Input (New York).
import type { ComponentProps } from 'react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function Input({ className, type, ...props }: ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={twMerge(
        clsx(
          'h-11 w-full min-w-0 rounded-xl bg-transparent px-3 text-base disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-accent',
          className,
        ),
      )}
      {...props}
    />
  )
}
