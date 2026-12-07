import Photo from "./Photo";

export default function ChatBubble({ mine, text, name, photo }) {
  if (mine) {
    return (
      <div className="flex animate-fade-up flex-col items-end gap-2">
        <span className="text-sm font-bold text-neutral-900">Anda</span>
        <p className="max-w-[75%] whitespace-pre-wrap break-words rounded-xl bg-brand-900 px-6 py-4 text-sm leading-relaxed text-white">
          {text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex animate-fade-up items-start gap-3">
      <Photo
        src={photo}
        alt=""
        className="mt-0.5 h-8 w-8 rounded-full object-cover"
        fallback={
          <span className="mt-0.5 grid h-8 w-8 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">
            {name.replace("Dr. ", "")[0]}
          </span>
        }
      />
      <div>
        <span className="text-sm font-bold text-neutral-900">{name}</span>
        <p className="mt-2 max-w-xl whitespace-pre-wrap break-words rounded-xl bg-neutral-900 px-6 py-4 text-sm leading-relaxed text-white">
          {text}
        </p>
      </div>
    </div>
  );
}