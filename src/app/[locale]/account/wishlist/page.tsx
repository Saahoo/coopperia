'use client';

import { useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { t as getT } from '@/i18n';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Heart, ShoppingCart, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

interface WishlistItem {
  id: string;
  productId: string;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    images: string[];
    isActive: boolean;
  } | null;
}

export default function WishlistPage() {
  const { locale } = useStore();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWishlist = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/account/wishlist');
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      toast.error('Failed to load wishlist');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

  const remove = async (productId: string) => {
    try {
      const res = await fetch(`/api/account/wishlist/${productId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      setItems(prev => prev.filter(i => i.productId !== productId));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove');
    }
  };

  const addToCart = async (productId: string) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      if (!res.ok) throw new Error();
      toast.success('Added to cart');
      remove(productId);
    } catch {
      toast.error('Could not add to cart');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-playfair text-2xl font-bold">{getT(locale, 'account.wishlist')}</h1>
        <p className="text-sm text-muted-foreground">{items.length} saved items</p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-56 w-full" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <Heart className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Your wishlist is empty</p>
          <Button asChild className="mt-4"><Link href={`/${locale}/shop`}>Browse products</Link></Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const p = item.product;
            if (!p) return null;
            return (
              <div key={item.id} className="group rounded-xl border bg-card overflow-hidden">
                <Link href={`/${locale}/product/${p.slug}`} className="block">
                  {p.images?.[0] ? (
                    <Image src={p.images[0]} alt={p.name} width={400} height={300} className="h-44 w-full object-cover" />
                  ) : (
                    <div className="flex h-44 w-full items-center justify-center bg-muted"><Heart className="h-8 w-8 text-muted-foreground" /></div>
                  )}
                </Link>
                <div className="p-3">
                  {!p.isActive && <Badge variant="destructive" className="mb-1">Unavailable</Badge>}
                  <Link href={`/${locale}/product/${p.slug}`} className="text-sm font-medium hover:underline line-clamp-2">{p.name}</Link>
                  <p className="mt-1 text-sm font-semibold">{p.price}</p>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" className="flex-1" onClick={() => addToCart(p.id)} disabled={!p.isActive}>
                      <ShoppingCart className="mr-1 h-4 w-4" />Add to cart
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(p.id)} aria-label="Remove">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}