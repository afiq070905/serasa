import Button from "./Button";
import Icon from "./Icon";

export default function RecentCard({ title, time, tone, to }) {
  return (
    <article className="flex items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div>
        <span className="inline-flex items-center gap-1 rounded bg-brand-50 px-2 py-0.5 text-[9px] font-semibold">
          <Icon name="clock" size={10} /> Terakhir Dibuka
        </span>
        <div className="mt-2 flex items-center gap-3">
          <span className={`grid h-10 w-10 place-items-center rounded-lg ${tone}`}><Icon name="save" size={18} /></span>
          <div>
            <h3 className="text-lg font-bold">{title}</h3>
            <p className="text-[10px] text-neutral-500">• {time}</p>
          </div>
        </div>
      </div>
      <Button to={to} className="gap-2 !px-4 !py-2 !text-xs"><Icon name="arrowCircle" size={16} /> Lanjutkan</Button>
    </article>
  );
}