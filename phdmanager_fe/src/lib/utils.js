import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
export const validateUTAEmail = (email) => {
  return email.endsWith('@uta.edu') || email.endsWith('@mavs.uta.edu');
};
