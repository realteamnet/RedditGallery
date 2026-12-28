export function metaKey(text, key) {
  return new RegExp(`^//\\s*@${key}\\s+(\\S+)`, 'm').exec(text || '')?.[1];
}
