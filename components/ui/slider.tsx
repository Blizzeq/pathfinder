"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  onValueChange?: (value: number) => void;
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, onValueChange, onChange, value, min = 0, max = 100, ...props }, ref) => {
    const internalRef = React.useRef<HTMLInputElement>(null);
    const sliderRef = (ref as React.RefObject<HTMLInputElement>) || internalRef;

    const updateSliderProgress = (input: HTMLInputElement) => {
      const val = Number(input.value);
      const minimum = Number(input.min) || 0;
      const maximum = Number(input.max) || 100;
      const percentage = ((val - minimum) / (maximum - minimum)) * 100;
      input.style.setProperty('--value', `${percentage}%`);
    };

    React.useEffect(() => {
      if (sliderRef.current) {
        updateSliderProgress(sliderRef.current);
      }
    }, [value, sliderRef]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      updateSliderProgress(e.target);
      if (onValueChange) {
        onValueChange(Number(e.target.value));
      }
      if (onChange) {
        onChange(e);
      }
    };

    return (
      <input
        type="range"
        className={cn(
          "w-full h-2 rounded-lg appearance-none cursor-pointer slider-custom",
          className
        )}
        ref={sliderRef}
        value={value}
        min={min}
        max={max}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
Slider.displayName = "Slider";

export { Slider };
