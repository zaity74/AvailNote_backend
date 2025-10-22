export const MATCH_STATUS = ['SCHEDULED','LIVE','HT','POSTPONED','SUSPENDED','ABANDONED','CANCELLED','FT','AET','PEN'];

export const normaliseStatus = (v) => {
  if (!v) return 'SCHEDULED';
  const up = String(v).toUpperCase().trim();
  // alias courants depuis le diagramme
  if (up === 'SCHEDULE') return 'SCHEDULED';
  if (up === 'ABANDONNED') return 'ABANDONED';
  return MATCH_STATUS.includes(up) ? up : 'SCHEDULED';
};