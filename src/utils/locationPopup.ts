import type { ClickedLocationInfo } from '../services/geocodeService';
import type { WeatherInfo } from '../services/weatherService';

export function makeSavedPlaceId(lat: number, lng: number): string {
  return `place:${lat.toFixed(5)},${lng.toFixed(5)}`;
}

export function renderLocationPopupHtml(
  info: ClickedLocationInfo,
  isSaved: boolean,
  weather?: WeatherInfo | null
): string {
  const coordStr = `${info.lat.toFixed(6)}, ${info.lng.toFixed(6)}`;
  const summaryShort =
    info.summary && info.summary.length > 220
      ? `${info.summary.slice(0, 220)}...`
      : info.summary;

  const weatherHtml = weather
    ? `<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 8px; border-radius:8px; background:rgba(59,130,246,0.14); border:1px solid rgba(59,130,246,0.25); margin-bottom:8px; font-size:11px;">
        <span style="font-weight:600; color:#e2e8f0;">${weather.conditionEmoji} ${weather.temperatureC}°C · ${weather.conditionText}</span>
        <span style="color:#93c5fd; font-size:10px;">湿度 ${weather.humidity}% · 风 ${weather.windSpeedKmh}km/h${
          weather.localTimeStr ? ` · 当地 ${weather.localTimeStr}` : ''
        }</span>
      </div>`
    : '';

  const detailsHtml = info.loading
    ? `<div style="font-size:11px; color:#94a3b8; padding-top:6px; border-top:1px solid rgba(148,163,184,0.18);">正在识别建筑名称与简介...</div>`
    : info.buildingName
    ? `<div style="padding-top:8px; border-top:1px solid rgba(148,163,184,0.18);">
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
          <strong style="font-size:13px; color:#ffffff; word-break:break-word;">${info.buildingName}</strong>
          ${
            info.placeType
              ? `<span style="font-size:10px; padding:1px 6px; border-radius:999px; background:rgba(16,185,129,0.18); color:#6ee7b7; white-space:nowrap;">${info.placeType}</span>`
              : ''
          }
        </div>
        ${
          info.address
            ? `<div style="font-size:11px; color:#94a3b8; margin-bottom:5px; line-height:1.4; word-break:break-word;">${info.address}</div>`
            : ''
        }
        ${
          summaryShort
            ? `<div class="custom-scrollbar" style="font-size:11px; line-height:1.5; color:#cbd5e1; background:rgba(255,255,255,0.06); padding:7px 9px; border-radius:8px; margin-top:5px; max-height:110px; overflow-y:auto;">${summaryShort}</div>`
            : ''
        }
      </div>`
    : info.address
    ? `<div style="padding-top:8px; border-top:1px solid rgba(148,163,184,0.18); font-size:11px; color:#94a3b8; line-height:1.4; word-break:break-word;">${info.address}</div>`
    : `<div style="padding-top:8px; border-top:1px solid rgba(148,163,184,0.18); font-size:11px; color:#64748b;">该位置暂无建筑名称记录</div>`;

  return `
    <div style="background: rgba(15,23,42,0.94); color: #f8fafc; padding: 12px 14px; border-radius: 14px; font-size: 12px; width: 300px; max-width: calc(100vw - 32px); box-sizing: border-box; border: 1px solid rgba(148,163,184,0.22); backdrop-filter: blur(12px);">
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:6px;">
        <span style="font-size:10px; font-weight:700; letter-spacing:0.04em; color:#60a5fa;">地图坐标定位</span>
        <div style="display:flex; align-items:center; gap:5px;">
          <button id="save-place-btn" style="font-size:10px; line-height:1.2; padding:3px 7px; border-radius:6px; background:${isSaved ? 'rgba(245,158,11,0.28)' : 'rgba(148,163,184,0.16)'}; color:${isSaved ? '#fcd34d' : '#e2e8f0'}; border:1px solid ${isSaved ? 'rgba(245,158,11,0.5)' : 'rgba(148,163,184,0.3)'}; cursor:pointer;">${isSaved ? '★ 已收藏' : '☆ 收藏'}</button>
          <a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${info.lat},${info.lng}" target="_blank" rel="noreferrer" style="font-size:10px; line-height:1.2; padding:3px 7px; border-radius:6px; background:rgba(16,185,129,0.2); color:#6ee7b7; border:1px solid rgba(16,185,129,0.38); text-decoration:none;">街景</a>
          <button id="copy-coord-btn" data-coord="${coordStr}" style="font-size:10px; line-height:1.2; padding:3px 7px; border-radius:6px; background:rgba(59,130,246,0.22); color:#93c5fd; border:1px solid rgba(59,130,246,0.38); cursor:pointer;">复制</button>
          <button id="close-coord-popup-btn" title="关闭" style="width:20px; height:20px; display:flex; align-items:center; justify-content:center; border-radius:6px; background:rgba(148,163,184,0.14); color:#cbd5e1; border:none; font-size:14px; line-height:1; cursor:pointer;">×</button>
        </div>
      </div>
      <div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:12px; font-weight:600; color:#e2e8f0; margin-bottom:8px; user-select:text;">
        ${coordStr}
      </div>
      ${weatherHtml}
      ${detailsHtml}
    </div>
  `;
}
