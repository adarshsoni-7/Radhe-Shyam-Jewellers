import type { CartLineItem } from '../../services/cartService';
import { CartItem } from './CartItem';

interface CartListProps {
  items: readonly CartLineItem[];
  compact?: boolean;
  onUpdateQuantity: (lineId: string, nextQuantity: number) => void;
  onUpdateVariant?: (lineId: string, groupId: string, optionId: string) => void;
  onRemove: (lineId: string) => void;
  onNavigateProduct: (slug: string) => void;
}

export function CartList({
  items,
  compact = false,
  onUpdateQuantity,
  onUpdateVariant,
  onRemove,
  onNavigateProduct,
}: CartListProps) {
  return (
    <ul
      aria-label="Shopping cart items"
      className="divide-y divide-[#E6DCD1]"
    >
      {items.map((item) => (
        <li key={item.lineId}>
          <CartItem
            item={item}
            compact={compact}
            onUpdateQuantity={onUpdateQuantity}
            onUpdateVariant={onUpdateVariant}
            onRemove={onRemove}
            onNavigateProduct={onNavigateProduct}
          />
        </li>
      ))}
    </ul>
  );
}
