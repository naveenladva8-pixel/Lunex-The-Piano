/// <reference types="react-scripts" />

declare module 'clsx' {
  type ClassValue = string | number | boolean | undefined | null | ClassValue[];
  export default function clsx(...classes: ClassValue[]): string;
  export function clsx(...classes: ClassValue[]): string;
}
