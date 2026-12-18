export interface HotspotRegion {
  id: string;
  nameZh: string;
  subtitle: string;
  lat: number;
  lng: number;
  zoom: number;
  badge: string;
}

export const HOTSPOT_REGIONS: HotspotRegion[] = [
  {
    id: 'silicon-valley',
    nameZh: '硅谷与旧金山湾区',
    subtitle: 'Apple · Google · NVIDIA · 勇士 · 斯坦福',
    lat: 37.55,
    lng: -122.15,
    zoom: 9.2,
    badge: '北美科技',
  },
  {
    id: 'nyc-metro',
    nameZh: '纽约都市圈',
    subtitle: '高盛 · 摩根大通 · 尼克斯 · 自由人 · 哥大',
    lat: 40.75,
    lng: -73.98,
    zoom: 10.2,
    badge: '金融中心',
  },
  {
    id: 'london-metro',
    nameZh: '伦敦都市圈',
    subtitle: '阿森纳 · 切尔西 · 热刺 · 帝国理工',
    lat: 51.51,
    lng: -0.12,
    zoom: 10.2,
    badge: '英超与名校',
  },
  {
    id: 'greater-bay',
    nameZh: '粤港澳大湾区',
    subtitle: '腾讯 · 华为 · 香港大学 · 深圳/香港',
    lat: 22.45,
    lng: 114.05,
    zoom: 9.5,
    badge: '亚洲科创',
  },
  {
    id: 'tokyo-metro',
    nameZh: '东京都市圈',
    subtitle: '索尼 · 东京大学 · 东京塔 · 银座',
    lat: 35.68,
    lng: 139.75,
    zoom: 10.2,
    badge: '东亚都会',
  },
  {
    id: 'paris-metro',
    nameZh: '巴黎都市圈',
    subtitle: 'LVMH · 巴黎圣日耳曼 · PSL 大学',
    lat: 48.86,
    lng: 2.34,
    zoom: 10.5,
    badge: '欧洲艺术',
  },
  {
    id: 'la-metro',
    nameZh: '大洛杉矶地区',
    subtitle: '湖人 · 快船 · 道奇 · 迪士尼 · UCLA',
    lat: 34.03,
    lng: -118.28,
    zoom: 9.6,
    badge: '体育与娱乐',
  },
];
