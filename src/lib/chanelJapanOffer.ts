export const CHANEL_JAPAN_OFFER = {
  key: 'chanel-25-jp',
  price: 34900,
  compareAt: 1168000,
  currency: 'JPY',
  country: 'JP',
  language: 'ja',
} as const;

export const formatChanelYen = (amount: number) => `¥${new Intl.NumberFormat('ja-JP').format(amount)}`;