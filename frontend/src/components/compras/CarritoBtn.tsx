import { useCarrito } from "../../context/CarritoContext";
import "./CarritoBtn.css";

export const CarritoBtn = () => {
  const { totalItems, openDrawer } = useCarrito();

  return (
    <button className="carrito-btn" onClick={openDrawer} aria-label="Abrir carrito">
      <span className="carrito-btn-icon">🛒</span>
      {totalItems > 0 && (
        <span className="carrito-badge">{totalItems > 9 ? "9+" : totalItems}</span>
      )}
    </button>
  );
};