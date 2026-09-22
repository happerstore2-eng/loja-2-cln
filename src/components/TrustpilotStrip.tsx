import trustpilot from "@/assets/trustpilot-47.png.asset.json";

export const TrustpilotStrip = ({
  className = "",
  size = "default",
}: {
  className?: string;
  size?: "default" | "sm";
}) => (
  <div className={`flex justify-center mt-3 ${className}`}>
    <img
      src={trustpilot.url}
      alt="Trustpilot 4.6 out of 5 based on 12,467 reviews"
      loading="lazy"
      className={`${size === "sm" ? "max-w-[170px]" : "max-w-[260px]"} w-full h-auto opacity-95`}
    />
  </div>
);

export default TrustpilotStrip;
