import { Link } from "react-router-dom";
import { PRODUCT_MENU, type ProductMenuIcon } from "@/content/marketing/nav";
import { cn } from "@/lib/utils";

type Item = (typeof PRODUCT_MENU)[number];

/** One product in the menu. Pointing at it changes the drawing beside the list. */
export function ProductMenuItem({ item, active, onPreview, onNavigate }: {
  item: Item;
  active: boolean;
  onPreview: (icon: ProductMenuIcon) => void;
  onNavigate: () => void;
}) {
  const show = () => onPreview(item.icon);
  return (
    <li onPointerEnter={show} onFocus={show}>
      <Link
        to={item.to}
        role="menuitem"
        onClick={onNavigate}
        className={cn("block rounded-2xl px-4 py-3 outline-none transition-colors duration-300", active ? "bg-foreground/[0.05]" : "hover:bg-foreground/[0.03]")}
      >
        <span className="text-[14.5px] font-medium">{item.title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{item.desc}</span>
      </Link>
    </li>
  );
}
