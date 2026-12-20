/*
 * Key rows, in key units (a 60% board, 15u wide). A string is a stack key,
 * a number is a blank key of that width. The number row is the display strip.
 */
export const ROWS: (number | string)[][] = [
  [1.5, "node", "python", "go", "laravel", "php", "ruby", "rails", "django", "fastapi", "next", 1, 1, 1.5],
  [1.75, "express", "bun", "deno", "java", "kotlin", "swift", "flutter", "csharp", "rust", 1, 1, 2.25],
  [2.25, "elixir", "curl", "spring", "nest", "flask", "nuxt", "supabase", 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];
