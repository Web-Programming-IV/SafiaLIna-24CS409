import { ShoppingBag } from 'lucide-react';

function BrandLogo({ light = false }) {
  return (
    <span className={`brand${light ? ' brand--light' : ''}`}>
      <span className="brand__icon" aria-hidden="true">
        <ShoppingBag size={21} strokeWidth={2.2} />
      </span>
      <span className="brand__wordmark">
        UniKart<span className="brand__period">.</span>
      </span>
    </span>
  );
}

export default BrandLogo;
