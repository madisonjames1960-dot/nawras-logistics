import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useI18n } from "@/lib/i18n";
import { statusLabel } from "@/lib/statuses";

export default function ShipmentMap({ events = [] }) {
  const { lang } = useI18n();
  const points = events
    .filter((event) => typeof event.lat === "number" && typeof event.lng === "number")
    .map((event) => ({ position: [event.lat, event.lng], event }));

  if (!points.length) {
    return <div className="flex h-full items-center justify-center bg-brand-navy/5 text-xs text-muted-foreground">—</div>;
  }

  const positions = points.map((point) => point.position);
  const bounds = positions.length > 1 ? positions : undefined;
  const center = positions[0];

  return (
    <MapContainer
      center={center}
      zoom={positions.length > 1 ? 5 : 9}
      bounds={bounds}
      boundsOptions={{ padding: [48, 48] }}
      scrollWheelZoom={false}
      className="h-full w-full"
      attributionControl
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {positions.length > 1 ? (
        <Polyline positions={positions} pathOptions={{ color: "#0A1F33", weight: 2, dashArray: "6 6", opacity: 0.7 }} />
      ) : null}
      {points.map((point, index) => (
        <CircleMarker
          key={`${point.event.id ?? index}-${index}`}
          center={point.position}
          radius={index === points.length - 1 ? 7 : 4.5}
          pathOptions={{
            color: "#0A1F33",
            weight: 1.5,
            fillColor: index === points.length - 1 ? "#E85D04" : "#0A1F33",
            fillOpacity: index === points.length - 1 ? 1 : 0.65,
          }}
        >
          <Tooltip direction="top" offset={[0, -6]}>
            {statusLabel(point.event.status, lang)}
            {point.event.location_name ? ` · ${point.event.location_name}` : ""}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}