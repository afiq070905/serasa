import Button from "./Button";

export default function ContactCards() {
  return (
    <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
      <article className="rounded-lg bg-white p-5 shadow-md">
        <p className="text-[10px] text-neutral-500">WhatsApp & Hotline</p>
        <p className="mt-1 text-xl font-bold">+62 818 818 8118</p>
        <p className="mt-1 text-[10px] text-neutral-500">Konsultasi langsung dengan respons dalam 24 jam</p>
        <Button href="https://wa.me/628188188118" variant="lilac" className="mt-4 w-full !py-2 !text-[10px]">Chat via WhatsApp</Button>
      </article>
      <article className="rounded-lg bg-white p-5 shadow-md">
        <p className="text-[10px] text-neutral-500">Email Dukungan</p>
        <p className="mt-1 text-xl font-bold">serasa@gmail.com</p>
        <p className="mt-1 text-[10px] text-neutral-500">Balasan terperinci dalam waktu maksimal 1 × 24 jam.</p>
        <Button href="mailto:serasa@gmail.com" variant="blush" className="mt-4 w-full !py-2 !text-[10px]">Kirim Email</Button>
      </article>
    </div>
  );
}
