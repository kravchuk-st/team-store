import { routes } from './app.routes';
import { About } from './pages/about/about';
import { Cart } from './pages/cart/cart';
import { Catalog } from './pages/catalog/catalog';
import { Checkout } from './pages/checkout/checkout';

describe('routes', () => {
  const find = (path: string) => routes.find((r) => r.path === path);

  it('redirects the empty path to about', () => {
    expect(find('')).toMatchObject({ redirectTo: 'about', pathMatch: 'full' });
  });

  it('maps pages to their components', () => {
    expect(find('about')?.component).toBe(About);
    expect(find('catalog')?.component).toBe(Catalog);
    expect(find('cart')?.component).toBe(Cart);
    expect(find('checkout')?.component).toBe(Checkout);
  });

  it('redirects unknown paths to about', () => {
    expect(find('**')?.redirectTo).toBe('about');
  });
});
