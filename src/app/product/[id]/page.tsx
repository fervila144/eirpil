
"use client"

import { use, useEffect, useState } from 'react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Product } from '@/lib/types';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MessageCircle, ShoppingBag, ShoppingCart, Loader2, Info, ChevronRight, AlertTriangle, Tag, ChevronLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { CartSheet } from '@/components/cart/CartSheet';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useAppearanceStore } from '@/hooks/use-appearance-store';
import { useCartStore } from '@/hooks/use-cart-store';
import { cn } from '@/lib/utils';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const db = useFirestore();
  const { appearance } = useAppearanceStore();
  const { addItem } = useCartStore();
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const productRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'products', id);
  }, [db, id]);

  const { data: product, isLoading, error } = useDoc<Product>(productRef);

  // Actualizar el título de la pestaña con el nombre del producto
  useEffect(() => {
    if (product) {
      document.title = `${product.name} | ${appearance.logoText}`;
    }
  }, [product, appearance.logoText]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="h-20 border-b flex items-center px-4 md:px-8">
          <Skeleton className="h-8 w-48 rounded-full" />
        </header>
        <main className="container mx-auto px-4 py-8 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <Skeleton className="aspect-square w-full rounded-[3rem]" />
            <div className="space-y-8 py-8">
              <Skeleton className="h-12 w-3/4 rounded-full" />
              <Skeleton className="h-8 w-1/4 rounded-full" />
              <div className="space-y-3">
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-full rounded-full" />
                <Skeleton className="h-4 w-2/3 rounded-full" />
              </div>
              <Skeleton className="h-16 w-full rounded-3xl" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-background">
        <div className="bg-white dark:bg-black p-16 rounded-[4rem] shadow-xl max-w-md w-full space-y-8">
          <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto">
            <Info className="h-12 w-12 text-primary" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-black">¡Oh no!</h1>
            <p className="text-muted-foreground font-medium">Este producto ya no está disponible o ha sido movido.</p>
          </div>
          <Link href="/">
            <Button className="w-full h-14 rounded-3xl text-lg font-bold">Explorar el catálogo</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isLastUnit = product.stock === 1;
  const formattedPrice = product.price.toLocaleString('es-ES', { minimumFractionDigits: 0 });
  
  // Gallery logic
  const allImages = product.images && product.images.length > 0 ? product.images : [product.imageUrl];
  const activeImage = allImages[activeImageIndex] || product.imageUrl;

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  const whatsappMessage = encodeURIComponent(`Hola, me interesa este producto: ${product.name}. Precio: $${formattedPrice}`);
  const whatsappUrl = `https://wa.me/5491168155653?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 w-full bg-background/60 backdrop-blur-xl border-b border-primary/10">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold hover:opacity-70 transition-all">
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Seguir explorando</span>
          </Link>
          <div className="flex items-center gap-3">
            {appearance.logoUrl ? (
              <img src={appearance.logoUrl} alt={appearance.logoText} className="h-8 object-contain" />
            ) : (
              <div className="flex items-center gap-2">
                <ShoppingBag className="text-primary h-6 w-6" />
                <span className="text-lg font-black tracking-tighter uppercase">{appearance.logoText}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            <ThemeToggle />
            <CartSheet />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 md:py-16">
        <nav className="flex items-center gap-2 text-xs font-bold text-muted-foreground mb-10 uppercase tracking-widest">
          <Link href="/">Colección</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-primary">{product.category || 'Producto'}</span>
        </nav>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24 items-start">
          <div className="space-y-6">
            <div className="relative aspect-[4/5] rounded-[3.5rem] overflow-hidden shadow-2xl bg-white dark:bg-white/5 group">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                className={`object-cover transition-transform duration-1000 group-hover:scale-105 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}
                priority
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              
              {/* Botones de navegación en la imagen */}
              {allImages.length > 1 && (
                <>
                  <button 
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/40 z-20"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button 
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-white/40 z-20"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                  
                  {/* Indicador de puntos */}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
                    {allImages.map((_, i) => (
                      <div 
                        key={i} 
                        className={cn(
                          "h-1.5 rounded-full transition-all",
                          activeImageIndex === i ? "w-6 bg-white shadow-md" : "w-1.5 bg-white/50"
                        )} 
                      />
                    ))}
                  </div>
                </>
              )}

              {product.isOffer && (
                <div className="absolute top-10 -left-12 z-20 bg-yellow-400 text-black py-2 w-64 text-center -rotate-45 font-black text-xs uppercase tracking-[0.3em] shadow-2xl border-y-2 border-black/10 flex items-center justify-center gap-2">
                  <Tag className="h-4 w-4" /> OFERTA <Tag className="h-4 w-4" />
                </div>
              )}
            </div>
            
            {/* Gallery Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                {allImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={cn(
                      "relative h-24 w-20 rounded-2xl overflow-hidden border-2 transition-all flex-shrink-0 bg-white shadow-sm",
                      activeImageIndex === idx ? "border-primary scale-105 shadow-md" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <Image src={img} alt={`${product.name} ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-10 py-4">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-primary/10 text-primary border-none px-5 py-1.5 text-xs font-black rounded-full uppercase tracking-tighter">
                  {product.category || 'Edición Limitada'}
                </Badge>
                {product.isOffer && (
                  <Badge className="bg-yellow-400 text-black border-none px-5 py-1.5 text-xs font-black rounded-full uppercase tracking-tighter flex items-center gap-1">
                    <Tag className="h-3 w-3" /> Oferta Especial
                  </Badge>
                )}
                {isOutOfStock && (
                  <Badge className="bg-destructive/10 text-destructive border-none px-5 py-1.5 text-xs font-black rounded-full uppercase tracking-tighter">
                    Sin stock
                  </Badge>
                )}
                {isLastUnit && (
                  <Badge className="bg-amber-500/10 text-amber-600 border-none px-5 py-1.5 text-xs font-black rounded-full uppercase tracking-tighter flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> Última unidad
                  </Badge>
                )}
              </div>
              <h2 className="text-4xl md:text-6xl font-headline font-black text-foreground leading-[1.05]">
                {product.name}
              </h2>
              <div className="text-3xl md:text-4xl font-black text-primary">
                ${formattedPrice}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground/60 border-b border-primary/10 pb-2">
                Detalles del producto
              </h3>
              <p className="text-lg md:text-xl text-foreground/70 dark:text-foreground/80 leading-relaxed font-medium">
                {product.description}
              </p>
            </div>

            <div className="space-y-4 pt-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={() => !isOutOfStock && addItem(product)}
                  disabled={isOutOfStock}
                  className="flex-1 h-20 rounded-[2rem] bg-primary hover:bg-primary/90 text-white text-xl font-black gap-4 shadow-[0_20px_40px_rgba(var(--primary),0.2)] transition-all hover:-translate-y-2 active:scale-95 border-none disabled:opacity-50 disabled:grayscale disabled:hover:translate-y-0"
                >
                  <ShoppingCart className="h-7 w-7" />
                  {isOutOfStock ? 'Agotado' : 'Añadir al carrito'}
                </Button>
                
                <Button 
                  asChild
                  className="flex-1 h-20 rounded-[2rem] bg-[#25D366] hover:bg-[#128C7E] text-white text-xl font-black gap-4 shadow-[0_20px_40px_rgba(37,211,102,0.25)] transition-all hover:-translate-y-2 active:scale-95 border-none"
                >
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-8 w-8 fill-white" />
                    Consultar por whatsapp
                  </a>
                </Button>
              </div>
              <div className="flex items-center justify-center gap-2 text-muted-foreground/60 text-sm font-bold pt-2">
                <Info className="h-4 w-4" /> Resolvemos tus dudas al instante
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
