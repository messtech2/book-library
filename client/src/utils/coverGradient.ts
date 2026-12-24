


export function coverGradient(title: string): string {
  let hash = 0
  for (const char of title) {
    hash = (hash * 31 + char.charCodeAt(0)) % 360
  }
  return `linear-gradient(135deg, hsl(${hash} 35% 58%), hsl(${hash} 40% 38%))`
}