import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { egyptCities } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export default function EgyptMap() {
  const { tr } = useI18n();

  return (
    <MapContainer
      center={[26.9, 30.4]}
      zoom={6}
      minZoom={5}
      maxZoom={9}
      scrollWheelZoom={false}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {egyptCities.map((city) => (
        <CircleMarker
          key={city.name.en}
          center={[city.lat, city.lng]}
          radius={city.hub ? 7 : 4.5}
          pathOptions={{
            color: "#0A1F33",
            weight: city.hub ? 2 : 1,
            fillColor: "#E85D04",
            fillOpacity: city.hub ? 1 : 0.7,
          }}
        >
          <Tooltip direction="top" offset={[0, -6]}>
            {tr(city.name)}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}