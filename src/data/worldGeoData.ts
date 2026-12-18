export interface ContinentLabel {
  id: string;
  nameZh: string;
  nameEn: string;
  lat: number;
  lng: number;
}

export interface CountryCapital {
  code: string;
  countryZh: string;
  countryEn: string;
  capitalZh: string;
  capitalEn: string;
  lat: number;
  lng: number;
}

export const CONTINENTS: ContinentLabel[] = [
  { id: 'asia', nameZh: '亚洲', nameEn: 'Asia', lat: 38, lng: 95 },
  { id: 'europe', nameZh: '欧洲', nameEn: 'Europe', lat: 52, lng: 15 },
  { id: 'north-america', nameZh: '北美洲', nameEn: 'North America', lat: 44, lng: -100 },
  { id: 'south-america', nameZh: '南美洲', nameEn: 'South America', lat: -15, lng: -60 },
  { id: 'africa', nameZh: '非洲', nameEn: 'Africa', lat: 5, lng: 20 },
  { id: 'oceania', nameZh: '大洋洲', nameEn: 'Oceania', lat: -24, lng: 135 },
  { id: 'antarctica', nameZh: '南极洲', nameEn: 'Antarctica', lat: -76, lng: 0 },
];

export const WORLD_CAPITALS: CountryCapital[] = [
  // 亚洲
  { code: 'CN', countryZh: '中国', countryEn: 'China', capitalZh: '北京', capitalEn: 'Beijing', lat: 39.9042, lng: 116.4074 },
  { code: 'JP', countryZh: '日本', countryEn: 'Japan', capitalZh: '东京', capitalEn: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { code: 'KR', countryZh: '韩国', countryEn: 'South Korea', capitalZh: '首尔', capitalEn: 'Seoul', lat: 37.5665, lng: 126.9780 },
  { code: 'IN', countryZh: '印度', countryEn: 'India', capitalZh: '新德里', capitalEn: 'New Delhi', lat: 28.6139, lng: 77.2090 },
  { code: 'SG', countryZh: '新加坡', countryEn: 'Singapore', capitalZh: '新加坡', capitalEn: 'Singapore', lat: 1.3521, lng: 103.8198 },
  { code: 'TH', countryZh: '泰国', countryEn: 'Thailand', capitalZh: '曼谷', capitalEn: 'Bangkok', lat: 13.7563, lng: 100.5018 },
  { code: 'VN', countryZh: '越南', countryEn: 'Vietnam', capitalZh: '河内', capitalEn: 'Hanoi', lat: 21.0285, lng: 105.8542 },
  { code: 'MY', countryZh: '马来西亚', countryEn: 'Malaysia', capitalZh: '吉隆坡', capitalEn: 'Kuala Lumpur', lat: 3.1390, lng: 101.6869 },
  { code: 'ID', countryZh: '印度尼西亚', countryEn: 'Indonesia', capitalZh: '雅加达', capitalEn: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { code: 'PH', countryZh: '菲律宾', countryEn: 'Philippines', capitalZh: '马尼拉', capitalEn: 'Manila', lat: 14.5995, lng: 120.9842 },
  { code: 'PK', countryZh: '巴基斯坦', countryEn: 'Pakistan', capitalZh: '伊斯兰堡', capitalEn: 'Islamabad', lat: 33.6844, lng: 73.0479 },
  { code: 'KZ', countryZh: '哈萨克斯坦', countryEn: 'Kazakhstan', capitalZh: '阿斯塔纳', capitalEn: 'Astana', lat: 51.1694, lng: 71.4491 },
  { code: 'SA', countryZh: '沙特阿拉伯', countryEn: 'Saudi Arabia', capitalZh: '利雅得', capitalEn: 'Riyadh', lat: 24.7136, lng: 46.6753 },
  { code: 'AE', countryZh: '阿联酋', countryEn: 'UAE', capitalZh: '阿布扎比', capitalEn: 'Abu Dhabi', lat: 24.4539, lng: 54.3773 },
  { code: 'QA', countryZh: '卡塔尔', countryEn: 'Qatar', capitalZh: '多哈', capitalEn: 'Doha', lat: 25.2854, lng: 51.5310 },
  { code: 'TR', countryZh: '土耳其', countryEn: 'Turkey', capitalZh: '安卡拉', capitalEn: 'Ankara', lat: 39.9334, lng: 32.8597 },
  { code: 'IR', countryZh: '伊朗', countryEn: 'Iran', capitalZh: '德黑兰', capitalEn: 'Tehran', lat: 35.6892, lng: 51.3890 },
  { code: 'IL', countryZh: '以色列', countryEn: 'Israel', capitalZh: '耶路撒冷', capitalEn: 'Jerusalem', lat: 31.7683, lng: 35.2137 },
  // 欧洲
  { code: 'GB', countryZh: '英国', countryEn: 'United Kingdom', capitalZh: '伦敦', capitalEn: 'London', lat: 51.5074, lng: -0.1278 },
  { code: 'FR', countryZh: '法国', countryEn: 'France', capitalZh: '巴黎', capitalEn: 'Paris', lat: 48.8566, lng: 2.3522 },
  { code: 'DEU', countryZh: '德国', countryEn: 'Germany', capitalZh: '柏林', capitalEn: 'Berlin', lat: 52.5200, lng: 13.4050 },
  { code: 'IT', countryZh: '意大利', countryEn: 'Italy', capitalZh: '罗马', capitalEn: 'Rome', lat: 41.9028, lng: 12.4964 },
  { code: 'ES', countryZh: '西班牙', countryEn: 'Spain', capitalZh: '马德里', capitalEn: 'Madrid', lat: 40.4168, lng: -3.7038 },
  { code: 'PT', countryZh: '葡萄牙', countryEn: 'Portugal', capitalZh: '里斯本', capitalEn: 'Lisbon', lat: 38.7223, lng: -9.1393 },
  { code: 'NL', countryZh: '荷兰', countryEn: 'Netherlands', capitalZh: '阿姆斯特丹', capitalEn: 'Amsterdam', lat: 52.3676, lng: 4.9041 },
  { code: 'BE', countryZh: '比利时', countryEn: 'Belgium', capitalZh: '布鲁塞尔', capitalEn: 'Brussels', lat: 50.8503, lng: 4.3517 },
  { code: 'CH', countryZh: '瑞士', countryEn: 'Switzerland', capitalZh: '伯尔尼', capitalEn: 'Bern', lat: 46.9480, lng: 7.4474 },
  { code: 'AT', countryZh: '奥地利', countryEn: 'Austria', capitalZh: '维也纳', capitalEn: 'Vienna', lat: 48.2082, lng: 16.3738 },
  { code: 'SE', countryZh: '瑞典', countryEn: 'Sweden', capitalZh: '斯德哥尔摩', capitalEn: 'Stockholm', lat: 59.3293, lng: 18.0686 },
  { code: 'NO', countryZh: '挪威', countryEn: 'Norway', capitalZh: '奥斯陆', capitalEn: 'Oslo', lat: 59.9139, lng: 10.7522 },
  { code: 'DK', countryZh: '丹麦', countryEn: 'Denmark', capitalZh: '哥本哈根', capitalEn: 'Copenhagen', lat: 55.6761, lng: 12.5683 },
  { code: 'FI', countryZh: '芬兰', countryEn: 'Finland', capitalZh: '赫尔辛基', capitalEn: 'Helsinki', lat: 60.1699, lng: 24.9384 },
  { code: 'IE', countryZh: '爱尔兰', countryEn: 'Ireland', capitalZh: '都柏林', capitalEn: 'Dublin', lat: 53.3498, lng: -6.2603 },
  { code: 'PL', countryZh: '波兰', countryEn: 'Poland', capitalZh: '华沙', capitalEn: 'Warsaw', lat: 52.2297, lng: 21.0122 },
  { code: 'CZ', countryZh: '捷克', countryEn: 'Czechia', capitalZh: '布拉格', capitalEn: 'Prague', lat: 50.0755, lng: 14.4378 },
  { code: 'GR', countryZh: '希腊', countryEn: 'Greece', capitalZh: '雅典', capitalEn: 'Athens', lat: 37.9838, lng: 23.7275 },
  { code: 'RU', countryZh: '俄罗斯', countryEn: 'Russia', capitalZh: '莫斯科', capitalEn: 'Moscow', lat: 55.7558, lng: 37.6173 },
  { code: 'UA', countryZh: '乌克兰', countryEn: 'Ukraine', capitalZh: '基辅', capitalEn: 'Kyiv', lat: 50.4501, lng: 30.5234 },
  // 北美洲
  { code: 'US', countryZh: '美国', countryEn: 'United States', capitalZh: '华盛顿', capitalEn: 'Washington, D.C.', lat: 38.9072, lng: -77.0369 },
  { code: 'CA', countryZh: '加拿大', countryEn: 'Canada', capitalZh: '渥太华', capitalEn: 'Ottawa', lat: 45.4215, lng: -75.6972 },
  { code: 'MX', countryZh: '墨西哥', countryEn: 'Mexico', capitalZh: '墨西哥城', capitalEn: 'Mexico City', lat: 19.4326, lng: -99.1332 },
  { code: 'CU', countryZh: '古巴', countryEn: 'Cuba', capitalZh: '哈瓦那', capitalEn: 'Havana', lat: 23.1136, lng: -82.3666 },
  // 南美洲
  { code: 'BR', countryZh: '巴西', countryEn: 'Brazil', capitalZh: '巴西利亚', capitalEn: 'Brasília', lat: -15.7975, lng: -47.8919 },
  { code: 'ARG', countryZh: '阿根廷', countryEn: 'Argentina', capitalZh: '布宜诺斯艾利斯', capitalEn: 'Buenos Aires', lat: -34.6037, lng: -58.3816 },
  { code: 'CL', countryZh: '智利', countryEn: 'Chile', capitalZh: '圣地亚哥', capitalEn: 'Santiago', lat: -33.4489, lng: -70.6693 },
  { code: 'CO', countryZh: '哥伦比亚', countryEn: 'Colombia', capitalZh: '波哥大', capitalEn: 'Bogotá', lat: 4.7110, lng: -74.0721 },
  { code: 'PE', countryZh: '秘鲁', countryEn: 'Peru', capitalZh: '利马', capitalEn: 'Lima', lat: -12.0464, lng: -77.0428 },
  // 非洲
  { code: 'EG', countryZh: '埃及', countryEn: 'Egypt', capitalZh: '开罗', capitalEn: 'Cairo', lat: 30.0444, lng: 31.2357 },
  { code: 'ZA', countryZh: '南非', countryEn: 'South Africa', capitalZh: '比勒陀利亚', capitalEn: 'Pretoria', lat: -25.7479, lng: 28.2293 },
  { code: 'NG', countryZh: '尼日利亚', countryEn: 'Nigeria', capitalZh: '阿布贾', capitalEn: 'Abuja', lat: 9.0765, lng: 7.3986 },
  { code: 'KE', countryZh: '肯尼亚', countryEn: 'Kenya', capitalZh: '内罗毕', capitalEn: 'Nairobi', lat: -1.2921, lng: 36.8219 },
  { code: 'MA', countryZh: '摩洛哥', countryEn: 'Morocco', capitalZh: '拉巴特', capitalEn: 'Rabat', lat: 34.0209, lng: -6.8416 },
  { code: 'ET', countryZh: '埃塞俄比亚', countryEn: 'Ethiopia', capitalZh: '亚的斯亚贝巴', capitalEn: 'Addis Ababa', lat: 9.0320, lng: 38.7469 },
  { code: 'DZ', countryZh: '阿尔及利亚', countryEn: 'Algeria', capitalZh: '阿尔及尔', capitalEn: 'Algiers', lat: 36.7538, lng: 3.0588 },
  { code: 'AO', countryZh: '安哥拉', countryEn: 'Angola', capitalZh: '罗安达', capitalEn: 'Luanda', lat: -8.8390, lng: 13.2894 },
  { code: 'BJ', countryZh: '贝宁', countryEn: 'Benin', capitalZh: '波多诺伏', capitalEn: 'Porto-Novo', lat: 6.4969, lng: 2.6289 },
  { code: 'BW', countryZh: '博茨瓦纳', countryEn: 'Botswana', capitalZh: '哈博罗内', capitalEn: 'Gaborone', lat: -24.6282, lng: 25.9231 },
  { code: 'BF', countryZh: '布基纳法索', countryEn: 'Burkina Faso', capitalZh: '瓦加杜古', capitalEn: 'Ouagadougou', lat: 12.3714, lng: -1.5197 },
  { code: 'BI', countryZh: '布隆迪', countryEn: 'Burundi', capitalZh: '基特加', capitalEn: 'Gitega', lat: -3.4264, lng: 29.9306 },
  { code: 'CV', countryZh: '佛得角', countryEn: 'Cabo Verde', capitalZh: '普拉亚', capitalEn: 'Praia', lat: 14.9331, lng: -23.5133 },
  { code: 'CM', countryZh: '喀麦隆', countryEn: 'Cameroon', capitalZh: '雅温得', capitalEn: 'Yaoundé', lat: 3.8480, lng: 11.5021 },
  { code: 'CF', countryZh: '中非', countryEn: 'Central African Republic', capitalZh: '班吉', capitalEn: 'Bangui', lat: 4.3947, lng: 18.5582 },
  { code: 'TD', countryZh: '乍得', countryEn: 'Chad', capitalZh: '恩贾梅纳', capitalEn: "N'Djamena", lat: 12.1348, lng: 15.0557 },
  { code: 'KM', countryZh: '科摩罗', countryEn: 'Comoros', capitalZh: '莫罗尼', capitalEn: 'Moroni', lat: -11.7172, lng: 43.2473 },
  { code: 'CG', countryZh: '刚果（布）', countryEn: 'Republic of the Congo', capitalZh: '布拉柴维尔', capitalEn: 'Brazzaville', lat: -4.2634, lng: 15.2429 },
  { code: 'CD', countryZh: '刚果（金）', countryEn: 'DR Congo', capitalZh: '金沙萨', capitalEn: 'Kinshasa', lat: -4.4419, lng: 15.2663 },
  { code: 'CI', countryZh: '科特迪瓦', countryEn: "Côte d'Ivoire", capitalZh: '亚穆苏克罗', capitalEn: 'Yamoussoukro', lat: 6.8276, lng: -5.2893 },
  { code: 'DJ', countryZh: '吉布提', countryEn: 'Djibouti', capitalZh: '吉布提', capitalEn: 'Djibouti', lat: 11.5721, lng: 43.1456 },
  { code: 'GQ', countryZh: '赤道几内亚', countryEn: 'Equatorial Guinea', capitalZh: '马拉博', capitalEn: 'Malabo', lat: 3.7504, lng: 8.7371 },
  { code: 'ER', countryZh: '厄立特里亚', countryEn: 'Eritrea', capitalZh: '阿斯马拉', capitalEn: 'Asmara', lat: 15.3229, lng: 38.9251 },
  { code: 'SZ', countryZh: '斯威士兰', countryEn: 'Eswatini', capitalZh: '姆巴巴内', capitalEn: 'Mbabane', lat: -26.3054, lng: 31.1367 },
  { code: 'GA', countryZh: '加蓬', countryEn: 'Gabon', capitalZh: '利伯维尔', capitalEn: 'Libreville', lat: 0.4162, lng: 9.4673 },
  { code: 'GM', countryZh: '冈比亚', countryEn: 'Gambia', capitalZh: '班珠尔', capitalEn: 'Banjul', lat: 13.4549, lng: -16.5790 },
  { code: 'GH', countryZh: '加纳', countryEn: 'Ghana', capitalZh: '阿克拉', capitalEn: 'Accra', lat: 5.6037, lng: -0.1870 },
  { code: 'GN', countryZh: '几内亚', countryEn: 'Guinea', capitalZh: '科纳克里', capitalEn: 'Conakry', lat: 9.6412, lng: -13.5784 },
  { code: 'GW', countryZh: '几内亚比绍', countryEn: 'Guinea-Bissau', capitalZh: '比绍', capitalEn: 'Bissau', lat: 11.8636, lng: -15.5977 },
  { code: 'LS', countryZh: '莱索托', countryEn: 'Lesotho', capitalZh: '马塞卢', capitalEn: 'Maseru', lat: -29.3167, lng: 27.4833 },
  { code: 'LR', countryZh: '利比里亚', countryEn: 'Liberia', capitalZh: '蒙罗维亚', capitalEn: 'Monrovia', lat: 6.3156, lng: -10.8074 },
  { code: 'LY', countryZh: '利比亚', countryEn: 'Libya', capitalZh: '的黎波里', capitalEn: 'Tripoli', lat: 32.8872, lng: 13.1913 },
  { code: 'MG', countryZh: '马达加斯加', countryEn: 'Madagascar', capitalZh: '塔那那利佛', capitalEn: 'Antananarivo', lat: -18.8792, lng: 47.5079 },
  { code: 'MW', countryZh: '马拉维', countryEn: 'Malawi', capitalZh: '利隆圭', capitalEn: 'Lilongwe', lat: -13.9626, lng: 33.7741 },
  { code: 'ML', countryZh: '马里', countryEn: 'Mali', capitalZh: '巴马科', capitalEn: 'Bamako', lat: 12.6392, lng: -8.0029 },
  { code: 'MR', countryZh: '毛里塔尼亚', countryEn: 'Mauritania', capitalZh: '努瓦克肖特', capitalEn: 'Nouakchott', lat: 18.0735, lng: -15.9582 },
  { code: 'MU', countryZh: '毛里求斯', countryEn: 'Mauritius', capitalZh: '路易港', capitalEn: 'Port Louis', lat: -20.1609, lng: 57.5012 },
  { code: 'MZ', countryZh: '莫桑比克', countryEn: 'Mozambique', capitalZh: '马普托', capitalEn: 'Maputo', lat: -25.9692, lng: 32.5732 },
  { code: 'NA', countryZh: '纳米比亚', countryEn: 'Namibia', capitalZh: '温得和克', capitalEn: 'Windhoek', lat: -22.5609, lng: 17.0658 },
  { code: 'NE', countryZh: '尼日尔', countryEn: 'Niger', capitalZh: '尼亚美', capitalEn: 'Niamey', lat: 13.5116, lng: 2.1254 },
  { code: 'RW', countryZh: '卢旺达', countryEn: 'Rwanda', capitalZh: '基加利', capitalEn: 'Kigali', lat: -1.9441, lng: 30.0619 },
  { code: 'ST', countryZh: '圣多美和普林西比', countryEn: 'São Tomé and Príncipe', capitalZh: '圣多美', capitalEn: 'São Tomé', lat: 0.3302, lng: 6.7333 },
  { code: 'SN', countryZh: '塞内加尔', countryEn: 'Senegal', capitalZh: '达喀尔', capitalEn: 'Dakar', lat: 14.7167, lng: -17.4677 },
  { code: 'SC', countryZh: '塞舌尔', countryEn: 'Seychelles', capitalZh: '维多利亚', capitalEn: 'Victoria', lat: -4.6191, lng: 55.4513 },
  { code: 'SL', countryZh: '塞拉利昂', countryEn: 'Sierra Leone', capitalZh: '弗里敦', capitalEn: 'Freetown', lat: 8.4657, lng: -13.2317 },
  { code: 'SO', countryZh: '索马里', countryEn: 'Somalia', capitalZh: '摩加迪沙', capitalEn: 'Mogadishu', lat: 2.0469, lng: 45.3182 },
  { code: 'SS', countryZh: '南苏丹', countryEn: 'South Sudan', capitalZh: '朱巴', capitalEn: 'Juba', lat: 4.8594, lng: 31.5713 },
  { code: 'SD', countryZh: '苏丹', countryEn: 'Sudan', capitalZh: '喀土穆', capitalEn: 'Khartoum', lat: 15.5007, lng: 32.5599 },
  { code: 'TZ', countryZh: '坦桑尼亚', countryEn: 'Tanzania', capitalZh: '多多马', capitalEn: 'Dodoma', lat: -6.1630, lng: 35.7516 },
  { code: 'TG', countryZh: '多哥', countryEn: 'Togo', capitalZh: '洛美', capitalEn: 'Lomé', lat: 6.1319, lng: 1.2228 },
  { code: 'TN', countryZh: '突尼斯', countryEn: 'Tunisia', capitalZh: '突尼斯', capitalEn: 'Tunis', lat: 36.8065, lng: 10.1815 },
  { code: 'UG', countryZh: '乌干达', countryEn: 'Uganda', capitalZh: '坎帕拉', capitalEn: 'Kampala', lat: 0.3476, lng: 32.5825 },
  { code: 'ZM', countryZh: '赞比亚', countryEn: 'Zambia', capitalZh: '卢萨卡', capitalEn: 'Lusaka', lat: -15.3875, lng: 28.3228 },
  { code: 'ZW', countryZh: '津巴布韦', countryEn: 'Zimbabwe', capitalZh: '哈拉雷', capitalEn: 'Harare', lat: -17.8252, lng: 31.0335 },
  { code: 'EH', countryZh: '西撒哈拉', countryEn: 'Western Sahara', capitalZh: '阿尤恩', capitalEn: 'Laayoune', lat: 27.1253, lng: -13.1625 },
  { code: 'SLD', countryZh: '索马里兰', countryEn: 'Somaliland', capitalZh: '哈尔格萨', capitalEn: 'Hargeisa', lat: 9.5600, lng: 44.0650 },
  { code: 'SH', countryZh: '圣赫勒拿', countryEn: 'Saint Helena', capitalZh: '詹姆斯敦', capitalEn: 'Jamestown', lat: -15.9254, lng: -5.7179 },
  // 大洋洲
  { code: 'AU', countryZh: '澳大利亚', countryEn: 'Australia', capitalZh: '堪培拉', capitalEn: 'Canberra', lat: -35.2809, lng: 149.1300 },
  { code: 'NZ', countryZh: '新西兰', countryEn: 'New Zealand', capitalZh: '惠灵顿', capitalEn: 'Wellington', lat: -41.2865, lng: 174.7762 },
];

export interface MajorCity {
  nameZh: string;
  nameEn: string;
  countryZh: string;
  lat: number;
  lng: number;
}

export const MAJOR_WORLD_CITIES: MajorCity[] = [
  // 中国
  { nameZh: '上海', nameEn: 'Shanghai', countryZh: '中国', lat: 31.2304, lng: 121.4737 },
  { nameZh: '广州', nameEn: 'Guangzhou', countryZh: '中国', lat: 23.1291, lng: 113.2644 },
  { nameZh: '深圳', nameEn: 'Shenzhen', countryZh: '中国', lat: 22.5431, lng: 114.0579 },
  { nameZh: '成都', nameEn: 'Chengdu', countryZh: '中国', lat: 30.5728, lng: 104.0668 },
  { nameZh: '杭州', nameEn: 'Hangzhou', countryZh: '中国', lat: 30.2741, lng: 120.1551 },
  { nameZh: '武汉', nameEn: 'Wuhan', countryZh: '中国', lat: 30.5928, lng: 114.3055 },
  { nameZh: '重庆', nameEn: 'Chongqing', countryZh: '中国', lat: 29.5630, lng: 106.5516 },
  { nameZh: '西安', nameEn: "Xi'an", countryZh: '中国', lat: 34.3416, lng: 108.9398 },
  { nameZh: '南京', nameEn: 'Nanjing', countryZh: '中国', lat: 32.0603, lng: 118.7969 },
  { nameZh: '香港', nameEn: 'Hong Kong', countryZh: '中国', lat: 22.3193, lng: 114.1694 },
  { nameZh: '台北', nameEn: 'Taipei', countryZh: '中国', lat: 25.0330, lng: 121.5654 },
  // 亚洲其他
  { nameZh: '大阪', nameEn: 'Osaka', countryZh: '日本', lat: 34.6937, lng: 135.5023 },
  { nameZh: '釜山', nameEn: 'Busan', countryZh: '韩国', lat: 35.1796, lng: 129.0756 },
  { nameZh: '孟买', nameEn: 'Mumbai', countryZh: '印度', lat: 19.0760, lng: 72.8777 },
  { nameZh: '班加罗尔', nameEn: 'Bengaluru', countryZh: '印度', lat: 12.9716, lng: 77.5946 },
  { nameZh: '迪拜', nameEn: 'Dubai', countryZh: '阿联酋', lat: 25.2048, lng: 55.2708 },
  { nameZh: '伊斯坦布尔', nameEn: 'Istanbul', countryZh: '土耳其', lat: 41.0082, lng: 28.9784 },
  { nameZh: '胡志明市', nameEn: 'Ho Chi Minh City', countryZh: '越南', lat: 10.8231, lng: 106.6297 },
  { nameZh: '泗水', nameEn: 'Surabaya', countryZh: '印度尼西亚', lat: -7.2575, lng: 112.7521 },
  { nameZh: '阿拉木图', nameEn: 'Almaty', countryZh: '哈萨克斯坦', lat: 43.2220, lng: 76.8512 },
  // 欧洲
  { nameZh: '曼彻斯特', nameEn: 'Manchester', countryZh: '英国', lat: 53.4808, lng: -2.2426 },
  { nameZh: '里昂', nameEn: 'Lyon', countryZh: '法国', lat: 45.7640, lng: 4.8357 },
  { nameZh: '马赛', nameEn: 'Marseille', countryZh: '法国', lat: 43.2965, lng: 5.3698 },
  { nameZh: '慕尼黑', nameEn: 'Munich', countryZh: '德国', lat: 48.1351, lng: 11.5820 },
  { nameZh: '法兰克福', nameEn: 'Frankfurt', countryZh: '德国', lat: 50.1109, lng: 8.6821 },
  { nameZh: '汉堡', nameEn: 'Hamburg', countryZh: '德国', lat: 53.5511, lng: 9.9937 },
  { nameZh: '米兰', nameEn: 'Milan', countryZh: '意大利', lat: 45.4642, lng: 9.1900 },
  { nameZh: '巴塞罗那', nameEn: 'Barcelona', countryZh: '西班牙', lat: 41.3874, lng: 2.1686 },
  { nameZh: '苏黎世', nameEn: 'Zurich', countryZh: '瑞士', lat: 47.3769, lng: 8.5417 },
  { nameZh: '圣彼得堡', nameEn: 'Saint Petersburg', countryZh: '俄罗斯', lat: 59.9311, lng: 30.3609 },
  // 北美洲
  { nameZh: '纽约', nameEn: 'New York', countryZh: '美国', lat: 40.7128, lng: -74.0060 },
  { nameZh: '洛杉矶', nameEn: 'Los Angeles', countryZh: '美国', lat: 34.0522, lng: -118.2437 },
  { nameZh: '芝加哥', nameEn: 'Chicago', countryZh: '美国', lat: 41.8781, lng: -87.6298 },
  { nameZh: '旧金山', nameEn: 'San Francisco', countryZh: '美国', lat: 37.7749, lng: -122.4194 },
  { nameZh: '休斯顿', nameEn: 'Houston', countryZh: '美国', lat: 29.7604, lng: -95.3698 },
  { nameZh: '迈阿密', nameEn: 'Miami', countryZh: '美国', lat: 25.7617, lng: -80.1918 },
  { nameZh: '西雅图', nameEn: 'Seattle', countryZh: '美国', lat: 47.6062, lng: -122.3321 },
  { nameZh: '多伦多', nameEn: 'Toronto', countryZh: '加拿大', lat: 43.6532, lng: -79.3832 },
  { nameZh: '温哥华', nameEn: 'Vancouver', countryZh: '加拿大', lat: 49.2827, lng: -123.1207 },
  { nameZh: '蒙特利尔', nameEn: 'Montreal', countryZh: '加拿大', lat: 45.5017, lng: -73.5673 },
  { nameZh: '蒙特雷', nameEn: 'Monterrey', countryZh: '墨西哥', lat: 25.6866, lng: -100.3161 },
  // 南美洲
  { nameZh: '圣保罗', nameEn: 'São Paulo', countryZh: '巴西', lat: -23.5505, lng: -46.6333 },
  { nameZh: '里约热内卢', nameEn: 'Rio de Janeiro', countryZh: '巴西', lat: -22.9068, lng: -43.1729 },
  { nameZh: '麦德林', nameEn: 'Medellín', countryZh: '哥伦比亚', lat: 6.2442, lng: -75.5812 },
  // 非洲
  { nameZh: '约翰内斯堡', nameEn: 'Johannesburg', countryZh: '南非', lat: -26.2041, lng: 28.0473 },
  { nameZh: '开普敦', nameEn: 'Cape Town', countryZh: '南非', lat: -33.9249, lng: 18.4241 },
  { nameZh: '拉各斯', nameEn: 'Lagos', countryZh: '尼日利亚', lat: 6.5244, lng: 3.3792 },
  { nameZh: '亚历山大', nameEn: 'Alexandria', countryZh: '埃及', lat: 31.2001, lng: 29.9187 },
  { nameZh: '卡萨布兰卡', nameEn: 'Casablanca', countryZh: '摩洛哥', lat: 33.5731, lng: -7.5898 },
  { nameZh: '蒙巴萨', nameEn: 'Mombasa', countryZh: '肯尼亚', lat: -4.0435, lng: 39.6682 },
  { nameZh: '达累斯萨拉姆', nameEn: 'Dar es Salaam', countryZh: '坦桑尼亚', lat: -6.7924, lng: 39.2083 },
  // 大洋洲
  { nameZh: '悉尼', nameEn: 'Sydney', countryZh: '澳大利亚', lat: -33.8688, lng: 151.2093 },
  { nameZh: '墨尔本', nameEn: 'Melbourne', countryZh: '澳大利亚', lat: -37.8136, lng: 144.9631 },
  { nameZh: '布里斯班', nameEn: 'Brisbane', countryZh: '澳大利亚', lat: -27.4698, lng: 153.0251 },
  { nameZh: '奥克兰', nameEn: 'Auckland', countryZh: '新西兰', lat: -36.8509, lng: 174.7645 },
];
