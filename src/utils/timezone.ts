const STATE_TIMEZONE_MAP: Record<string, { tz: string; label: string }> = {
  // Eastern Time
  CT: { tz: 'America/New_York', label: '美东时间 ET' },
  DE: { tz: 'America/New_York', label: '美东时间 ET' },
  DC: { tz: 'America/New_York', label: '美东时间 ET' },
  FL: { tz: 'America/New_York', label: '美东时间 ET' },
  GA: { tz: 'America/New_York', label: '美东时间 ET' },
  IN: { tz: 'America/Indiana/Indianapolis', label: '美东时间 ET' },
  KY: { tz: 'America/New_York', label: '美东时间 ET' },
  ME: { tz: 'America/New_York', label: '美东时间 ET' },
  MD: { tz: 'America/New_York', label: '美东时间 ET' },
  MA: { tz: 'America/New_York', label: '美东时间 ET' },
  MI: { tz: 'America/Detroit', label: '美东时间 ET' },
  NH: { tz: 'America/New_York', label: '美东时间 ET' },
  NJ: { tz: 'America/New_York', label: '美东时间 ET' },
  NY: { tz: 'America/New_York', label: '美东时间 ET' },
  NC: { tz: 'America/New_York', label: '美东时间 ET' },
  OH: { tz: 'America/New_York', label: '美东时间 ET' },
  PA: { tz: 'America/New_York', label: '美东时间 ET' },
  RI: { tz: 'America/New_York', label: '美东时间 ET' },
  SC: { tz: 'America/New_York', label: '美东时间 ET' },
  VT: { tz: 'America/New_York', label: '美东时间 ET' },
  VA: { tz: 'America/New_York', label: '美东时间 ET' },
  WV: { tz: 'America/New_York', label: '美东时间 ET' },
  // Central Time
  AL: { tz: 'America/Chicago', label: '美中时间 CT' },
  AR: { tz: 'America/Chicago', label: '美中时间 CT' },
  IL: { tz: 'America/Chicago', label: '美中时间 CT' },
  IA: { tz: 'America/Chicago', label: '美中时间 CT' },
  KS: { tz: 'America/Chicago', label: '美中时间 CT' },
  LA: { tz: 'America/Chicago', label: '美中时间 CT' },
  MN: { tz: 'America/Chicago', label: '美中时间 CT' },
  MS: { tz: 'America/Chicago', label: '美中时间 CT' },
  MO: { tz: 'America/Chicago', label: '美中时间 CT' },
  NE: { tz: 'America/Chicago', label: '美中时间 CT' },
  ND: { tz: 'America/Chicago', label: '美中时间 CT' },
  OK: { tz: 'America/Chicago', label: '美中时间 CT' },
  SD: { tz: 'America/Chicago', label: '美中时间 CT' },
  TN: { tz: 'America/Chicago', label: '美中时间 CT' },
  TX: { tz: 'America/Chicago', label: '美中时间 CT' },
  WI: { tz: 'America/Chicago', label: '美中时间 CT' },
  // Mountain Time
  AZ: { tz: 'America/Phoenix', label: '山地时间 MT' },
  CO: { tz: 'America/Denver', label: '山地时间 MT' },
  ID: { tz: 'America/Boise', label: '山地时间 MT' },
  MT: { tz: 'America/Denver', label: '山地时间 MT' },
  NM: { tz: 'America/Denver', label: '山地时间 MT' },
  UT: { tz: 'America/Denver', label: '山地时间 MT' },
  WY: { tz: 'America/Denver', label: '山地时间 MT' },
  // Pacific Time
  CA: { tz: 'America/Los_Angeles', label: '太平洋时间 PT' },
  NV: { tz: 'America/Los_Angeles', label: '太平洋时间 PT' },
  OR: { tz: 'America/Los_Angeles', label: '太平洋时间 PT' },
  WA: { tz: 'America/Los_Angeles', label: '太平洋时间 PT' },
  // Alaska & Hawaii
  AK: { tz: 'America/Anchorage', label: '阿拉斯加时间 AKT' },
  HI: { tz: 'Pacific/Honolulu', label: '夏威夷时间 HST' },
  // Canada
  ON: { tz: 'America/Toronto', label: '北美东部时间 ET' },
  // Global Countries / Regions
  CN: { tz: 'Asia/Shanghai', label: '北京时间 CST' },
  HK: { tz: 'Asia/Hong_Kong', label: '香港时间 HKT' },
  TW: { tz: 'Asia/Taipei', label: '台北时间 CST' },
  JP: { tz: 'Asia/Tokyo', label: '东京时间 JST' },
  KR: { tz: 'Asia/Seoul', label: '首尔时间 KST' },
  SG: { tz: 'Asia/Singapore', label: '新加坡时间 SGT' },
  AU: { tz: 'Australia/Sydney', label: '悉尼时间 AEST' },
  UK: { tz: 'Europe/London', label: '伦敦时间 GMT/BST' },
  GB: { tz: 'Europe/London', label: '伦敦时间 GMT/BST' },
  FR: { tz: 'Europe/Paris', label: '巴黎时间 CET' },
  DEU: { tz: 'Europe/Berlin', label: '柏林时间 CET' },
  ES: { tz: 'Europe/Madrid', label: '马德里时间 CET' },
  IT: { tz: 'Europe/Rome', label: '罗马时间 CET' },
  NL: { tz: 'Europe/Amsterdam', label: '阿姆斯特丹时间 CET' },
  CH: { tz: 'Europe/Zurich', label: '苏黎世时间 CET' },
  SE: { tz: 'Europe/Stockholm', label: '斯德哥尔摩时间 CET' },
  DK: { tz: 'Europe/Copenhagen', label: '哥本哈根时间 CET' },
  FI: { tz: 'Europe/Helsinki', label: '赫尔辛基时间 EET' },
  PT: { tz: 'Europe/Lisbon', label: '里斯本时间 WET' },
  SA: { tz: 'Asia/Riyadh', label: '利雅得时间 AST' },
  AE: { tz: 'Asia/Dubai', label: '迪拜时间 GST' },
  IND: { tz: 'Asia/Kolkata', label: '印度时间 IST' },
  BR: { tz: 'America/Sao_Paulo', label: '巴西利亚时间 BRT' },
  ARG: { tz: 'America/Argentina/Buenos_Aires', label: '布宜诺斯艾利斯时间 ART' },
};

export function getStateLocalTime(stateCode: string): { label: string; timeStr: string } {
  const info = STATE_TIMEZONE_MAP[stateCode] ?? {
    tz: 'UTC',
    label: '协调世界时 UTC',
  };
  try {
    const timeStr = new Date().toLocaleTimeString('zh-CN', {
      timeZone: info.tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    return { label: info.label, timeStr };
  } catch {
    return { label: info.label, timeStr: '--:--' };
  }
}
