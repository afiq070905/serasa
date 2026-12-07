import { Link } from "react-router-dom";

const variants = {
  dark: "bg-brand-900 text-white hover:bg-brand-700",
  black: "bg-neutral-900 text-white hover:bg-neutral-700",
  white: "bg-white text-brand-900 hover:bg-brand-50",
  lilac: "bg-lilac text-brand-900 hover:brightness-95",
  blush: "bg-blush text-brand-900 hover:brightness-95",
  teal: "bg-brand-700 text-white hover:bg-brand-900 disabled:hover:bg-brand-700",
};

export default function Button({ to, href, variant = "dark", className = "", children, ...rest }) {
  const cls = `inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 disabled:hover:translate-y-0 disabled:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${variants[variant]} ${className}`;
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{children}</a>;
  return <button className={cls} {...rest}>{children}</button>;
}
