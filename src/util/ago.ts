export function ago(sec) {
  const m = (Date.now() / 1000 - sec) / 60;
  return m < 60 ? Math.max(1, m | 0) + 'm' : m < 1440 ? ((m / 60) | 0) + 'h' : m < 43200 ? ((m / 1440) | 0) + 'd'
    : m < 525600 ? ((m / 43200) | 0) + 'mo' : ((m / 525600) | 0) + 'y';
}
