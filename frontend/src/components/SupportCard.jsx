import Button from "./Button";
import Photo from "./Photo";
import Icon from "./Icon";

const cardMeta = {
  "Peer Support": { label: "TERHUBUNG & DIDENGARKAN", icon: "users", action: "Jelajahi komunitas" },
  "Self Care": { label: "RAWAT DIRIMU", icon: "heart", action: "Mulai self care" },
  "Professional Help": { label: "DUKUNGAN PROFESIONAL", icon: "shield", action: "Temukan layanan" },
};

export default function SupportCard({ title, desc, color, image, to }) {
  const meta = cardMeta[title] || { label: "RUANG SERASA", icon: "sparkles", action: "Mulai sekarang" };
  return (
    <article className={`dash-support-card ${color}`} data-support={title.toLowerCase().replaceAll(" ", "-")}>
      <div className="dash-support-media">
        <Photo src={image} alt={`Ilustrasi ${title}`} className="dash-support-image" />
        <span className="dash-support-media-icon"><Icon name={meta.icon} size={20} /></span>
        <span className="dash-support-media-glow" aria-hidden="true" />
      </div>
      <div className="dash-support-copy">
        <span className="dash-support-eyebrow">{meta.label}</span>
        <h3>{title}</h3>
        <p>{desc}</p>
        <Button to={to} variant="white" className="dash-support-action">{meta.action}<Icon name="arrow" size={15} /></Button>
      </div>
      <span className="dash-support-number" aria-hidden="true">0{title === "Peer Support" ? 1 : title === "Self Care" ? 2 : 3}</span>
    </article>
  );
}
