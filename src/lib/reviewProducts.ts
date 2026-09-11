/** Products editable via /admin-reviews. */
export type ReviewProduct = {
  key: string;
  label: string;
  route: string;
  slots: number;
  note?: string;
};

export const REVIEW_PRODUCTS: ReviewProduct[] = [
  {
    key: "chanel-25-mini",
    label: "Chanel 25 Mini (todas as cores)",
    route: "/ch-25",
    slots: 10,
    note: "As 4 variantes (black/white/silver/burgundy) compartilham as mesmas fotos.",
  },
  { key: "lv-neverfull-gm", label: "LV Neverfull GM", route: "/lv-nf-gm", slots: 6 },
  { key: "lv-neverfull-noir", label: "LV Neverfull Noir", route: "/lv-nf-nr", slots: 6 },
  { key: "lv-boulogne", label: "LV Boulogne", route: "/lv-blg", slots: 6 },
  { key: "coach-tabby-20", label: "Coach Tabby 20", route: "/co-tb-20", slots: 6 },
  { key: "luxe-bag", label: "Luxe Bag", route: "/lx-bag", slots: 6 },
  { key: "ysl-heels-bag", label: "YSL Heels + Handbag Kit", route: "/ysl-hb", slots: 6 },
  { key: "ysl-heels", label: "YSL Heels (somente sapato)", route: "/ysl-heels", slots: 6 },
];
