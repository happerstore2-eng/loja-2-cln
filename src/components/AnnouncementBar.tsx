import { useState, useEffect } from "react";

const messages = [
  "FREE EXPRESS SHIPPING ON ALL ORDERS",
  "LIMITED SNEAKER DROP AVAILABLE NOW",
  "PREMIUM SNEAKERS CURATED FOR EVERYDAY STYLE",
];

export const AnnouncementBar = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((p) => (p + 1) % messages.length), 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-primary text-primary-foreground text-xs tracking-[0.2em] py-2.5 text-center font-medium overflow-hidden">
      <div className="transition-opacity duration-500" key={current}>
        {messages[current]}
      </div>
    </div>
  );
};
