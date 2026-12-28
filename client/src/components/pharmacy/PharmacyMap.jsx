import { ExternalLink } from "lucide-react";
import Card from "../common/Card";

export default function PharmacyMap({ pharmacy: { name, lat, lng } }) {
  const box = [lng - 0.008, lat - 0.005, lng + 0.008, lat + 0.005].join(",");
  return (
    <Card padding="p-0" className="overflow-hidden">
      <iframe
        title={`Map showing ${name}`}
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(box)}&layer=mapnik&marker=${lat}%2C${lng}`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-56 w-full border-0 bg-slate-100"
      />
      <a
        href={`https://www.openstreetmap.org/directions?to=${lat}%2C${lng}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-1.5 p-4 text-sm font-semibold text-primary-600 hover:text-primary-700"
      >
        Get directions <ExternalLink className="h-3.5 w-3.5" />
      </a>
    </Card>
  );
}
