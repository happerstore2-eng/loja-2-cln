import trustpilot46 from "@/assets/trustpilot-46.png.asset.json";

export const TrustpilotStrip = ({ className = "" }: { className?: string }) => (
  <div className={`flex justify-center mt-3 ${className}`}>
    <img
      src={trustpilot46.url}
      alt="Trustpilot 4.6 out of 5 based on 12,467 reviews"
      loading="lazy"
      className="w-full max-w-[260px] h-auto opacity-95"
    />
  </div>
);

export default TrustpilotStrip;
