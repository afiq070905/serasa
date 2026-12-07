import Button from "./Button";
import Icon from "./Icon";
import Photo from "./Photo";
import { formatKm } from "../services/location";

export default function FacilityCard({ facility, from, onOpen }) {
  return (
    <article className="group overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <button onClick={() => onOpen(facility, false)} className="block w-full text-left" aria-label={"Lihat detail " + facility.name}>
        <div className="h-52 overflow-hidden">
          <Photo
            src={facility.image}
            alt={facility.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            fallback={
              <div className="grid h-52 place-items-center bg-brand-50 text-brand-700">
                <Icon name="pin" size={40} />
              </div>
            }
          />
        </div>
        <div className="px-5 pt-4">
          <h3 className="text-xl font-bold">{facility.name}</h3>
          <p className="mt-2 text-sm">{facility.short}</p>
          {facility.km != null && (
            <p className="mt-2 text-xs font-semibold text-brand-700">
              {formatKm(facility.km)} km dari {from}
            </p>
          )}
        </div>
      </button>
      <div className="p-5 pt-4">
        <Button onClick={() => onOpen(facility, true)} className="gap-2 !rounded-lg !px-4 !py-2.5 !text-xs">
          <Icon name="phone" size={18} /> Cara Pendaftaran
        </Button>
      </div>
    </article>
  );
}