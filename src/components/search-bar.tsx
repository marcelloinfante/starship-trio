import { forwardRef, type InputHTMLAttributes } from "react";

import { TextField } from "./textfield";

type SearchBarProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: string;
};

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" strokeLinecap="round" />
    </svg>
  );
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  function SearchBar({ label, placeholder = "Search", ...props }, ref) {
    return (
      <TextField
        ref={ref}
        type="search"
        label={label}
        placeholder={placeholder}
        leadingIcon={<SearchIcon />}
        {...props}
      />
    );
  },
);
