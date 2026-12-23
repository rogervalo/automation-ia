/**
 * Datos observables de una tarjeta de producto.
 * El precio puede ser null si Liverpool cambia el formato o no lo publica.
 */
export interface Product {
  readonly title: string;
  readonly price: number | null;
  readonly priceText: string;
  readonly href: string;
}
