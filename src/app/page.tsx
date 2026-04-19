
"use client"

import { useState, useRef, useEffect } from 'react';
import { useProductsStore } from '@/hooks/use-products-store';
import { useCarouselStore } from '@/hooks/use-carousel-store';
import { useAppearanceStore } from '@/hooks/use-appearance-store';
import { useAdminStatus } from '@/hooks/use-admin-status';
import { useCategoriesStore } from '@/hooks/use-categories-store';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Search, ShoppingBag, Sparkles, Edit2, Check, X, Tag, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AuthButton } from '@/components/auth/AuthButton';
import { CartSheet } from '@/components/cart/CartSheet';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Image from 'next/image';
import Autoplay from 'embla-carousel-autoplay';
import { cn } from '@/lib/utils';

export default function CatalogPage() {
  const { products, isLoading: productsLoading } = useProductsStore();
  const { slides, isLoading: slidesLoading } = useCarouselStore();
  const { categories, isLoading: categoriesLoading } = useCategoriesStore();
  const { appearance, updateAppearance } = useAppearanceStore();
  const { isAdmin } = useAdminStatus();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(appearance.logoText);
  
  const [isEditingSubtitle, setIsEditingSubtitle] = useState(false);
  const [tempSubtitle, setTempSubtitle] = useState(appearance.catalogSubtitle || '');

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(appearance.catalogTitle || 'Nuestros Productos');
  
  const autoplayPlugin = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  );

  // Actualizar el título de la pestaña
  useEffect(() => {
    document.title = `${appearance.logoText} - Inicio`;
  }, [appearance.logoText]);

  useEffect(() => {
    setTempName(appearance.logoText);
    setTempSubtitle(appearance.catalogSubtitle || 'Calidad excepcional y diseño en cada detalle.');
    setTempTitle(appearance.catalogTitle || 'Nuestros Productos');
  }, [appearance.logoText, appearance.catalogSubtitle, appearance.catalogTitle]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (p.category && p.category.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !selectedCategory || p.category === selectedCategory;
    const isVisible = !p.isHidden || isAdmin; // Los admin siempre ven todo, los usuarios solo lo no oculto
    return matchesSearch && matchesCategory && isVisible;
  });

  const handleSaveName = () => {
    if (tempName.trim() && tempName !== appearance.logoText) {
      updateAppearance({ logoText: tempName.trim() });
    }
    setIsEditingName(false);
  };

  const handleSaveSubtitle = () => {
    if (tempSubtitle.trim() && tempSubtitle !== appearance.catalogSubtitle) {
      updateAppearance({ catalogSubtitle: tempSubtitle.trim() });
    }
    setIsEditingSubtitle(false);
  };

  const handleSaveTitle = () => {
    if (tempTitle.trim() && tempTitle !== appearance.catalogTitle) {
      updateAppearance({ catalogTitle: tempTitle.trim() });
    }
    setIsEditingTitle(false);
  };

  // Función para renderizar el título con estilo dividido
  const renderStyledTitle = (fullTitle: string) => {
    const parts = fullTitle.split(' ');
    if (parts.length <= 1) return <span className="text-primary">{fullTitle}</span>;
    
    const lastWord = parts.pop();
    const mainPart = parts.join(' ');
    return (
      <>
        {mainPart} <span className="text-primary">{lastWord}</span>
      </>
    );
  };

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-40 w-full border-b bg-background/60 backdrop-blur-xl border-primary/10">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {appearance.logoUrl ? (
              <div className="relative h-10 w-32">
                <img 
                  src={appearance.logoUrl} 
                  alt={appearance.logoText} 
                  className="h-full w-full object-contain object-left"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2.5 rounded-2xl">
                  <ShoppingBag className="text-primary h-6 w-6" />
                </div>
                <div className="group relative flex items-center gap-2">
                  {isAdmin && isEditingName ? (
                    <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200">
                      <Input 
                        value={tempName}
                        onChange={(e) => setTempName(e.target.value)}
                        className="h-8 w-40 font-headline font-black uppercase text-primary border-primary/30 rounded-lg"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveName();
                          if (e.key === 'Escape') setIsEditingName(false);
                        }}
                      />
                      <button className="text-green-500 hover:text-green-600 transition-colors" onClick={handleSaveName}>
                        <Check className="h-4 w-4" />
                      </button>
                      <button className="text-destructive hover:text-destructive/80 transition-colors" onClick={() => setIsEditingName(false)}>
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <h1 className="text-xl md:text-2xl font-headline font-black tracking-tight text-primary uppercase">
                        {appearance.logoText}
                      </h1>
                      {isAdmin && (
                        <button 
                          onClick={() => setIsEditingName(true)}
                          className="p-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-primary/10 rounded-full text-primary hover:bg-primary/20"
                          title="Editar nombre"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-4">
            <div className="relative hidden lg:block">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
              <input 
                placeholder="Explorar colección..." 
                className="pl-12 w-64 h-11 rounded-2xl bg-white/50 border border-primary/10 dark:bg-black/20 focus:border-primary/30 focus:ring-0 outline-none text-sm transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-1 md:gap-2">
              <ThemeToggle />
              <CartSheet />
              <AuthButton />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <section className={cn("mb-16", appearance.hideCarouselOnMobile && "hidden md:block")}>
          {slidesLoading ? (
            <Skeleton className="h-[250px] md:h-[500px] w-full rounded-[2rem] md:rounded-[3.5rem]" />
          ) : slides.length > 0 ? (
            <Carousel 
              className="w-full" 
              opts={{ loop: true }}
              plugins={[autoplayPlugin.current]}
            >
              <CarouselContent>
                {slides.map((slide, index) => (
                  <CarouselItem key={slide.id}>
                    <div className="flex flex-col md:flex-row items-center h-auto min-h-[350px] md:h-[550px] w-full rounded-[2.5rem] md:rounded-[3.5rem] overflow-hidden bg-white dark:bg-black/40 border border-primary/5 shadow-2xl transition-all">
                      {/* Lado de Contenido */}
                      <div className="w-full md:w-1/2 p-4 py-6 md:p-20 flex flex-col justify-center space-y-3 md:space-y-6 animate-in fade-in slide-in-from-left-10 duration-700">
                        <div className="inline-flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-full bg-primary/10 text-primary text-[8px] md:text-[10px] font-black uppercase tracking-widest self-start">
                          <Sparkles className="h-3 w-3" /> Colección Destacada
                        </div>
                        {slide.title && (
                          <h2 className="text-xl md:text-7xl font-black text-foreground leading-[0.95] tracking-tighter">
                            {slide.title}
                          </h2>
                        )}
                        {slide.subtitle && (
                          <p className="text-muted-foreground text-[10px] md:text-xl font-medium max-w-md leading-relaxed line-clamp-2 md:line-clamp-none">
                            {slide.subtitle}
                          </p>
                        )}
                        <div className="pt-1 md:pt-4">
                          <Button className="rounded-xl md:rounded-2xl h-8 md:h-14 px-4 md:px-8 text-[10px] md:text-lg font-bold gap-2 md:gap-3 shadow-xl group/btn transition-all">
                            Explorar <ArrowRight className="h-3 w-3 md:h-5 md:w-5 transition-transform group-hover/btn:translate-x-1" />
                          </Button>
                        </div>
                      </div>

                      {/* Lado de Imagen Completa */}
                      <div className="w-full md:w-1/2 h-[220px] md:h-full relative bg-secondary/10 flex items-center justify-center p-4 md:p-12 overflow-hidden">
                        <div className="relative w-full h-full transform transition-transform duration-1000 hover:scale-105">
                          <Image
                            src={slide.imageUrl}
                            alt={slide.title || 'Producto destacado'}
                            fill
                            className="object-contain"
                            priority={index === 0}
                            sizes="(max-width: 768px) 100vw, 50vw"
                          />
                        </div>
                        {/* Decoración sutil de fondo */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-radial-gradient from-primary/5 to-transparent -z-10 rounded-full blur-3xl" />
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="hidden md:flex gap-4 absolute bottom-8 left-20 z-20">
                <CarouselPrevious className="static h-12 w-12 rounded-full border border-primary/10 bg-white/80 hover:bg-primary hover:text-white backdrop-blur-xl transition-all transform-none shadow-sm" />
                <CarouselNext className="static h-12 w-12 rounded-full border border-primary/10 bg-white/80 hover:bg-primary hover:text-white backdrop-blur-xl transition-all transform-none shadow-sm" />
              </div>
            </Carousel>
          ) : null}
        </section>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl space-y-4">
            <div className="group relative flex items-center gap-4">
              {isAdmin && isEditingTitle ? (
                <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-200 w-full">
                  <Input 
                    value={tempTitle}
                    onChange={(e) => setTempTitle(e.target.value)}
                    className="h-16 w-full text-4xl md:text-6xl font-headline font-black border-primary/30 rounded-2xl"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveTitle();
                      if (e.key === 'Escape') setIsEditingTitle(false);
                    }}
                  />
                  <div className="flex flex-col gap-2">
                    <button className="text-green-500 hover:bg-green-500/10 p-2 rounded-xl" onClick={handleSaveTitle}>
                      <Check className="h-6 w-6" />
                    </button>
                    <button className="text-destructive hover:bg-destructive/10 p-2 rounded-xl" onClick={() => setIsEditingTitle(false)}>
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <h2 className="text-4xl md:text-6xl font-headline font-black text-foreground leading-[1.1]">
                    {renderStyledTitle(appearance.catalogTitle || 'Nuestros Productos')}
                  </h2>
                  {isAdmin && (
                    <button 
                      onClick={() => setIsEditingTitle(true)}
                      className="p-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary/10 rounded-full text-primary hover:bg-primary/20"
                      title="Editar título"
                    >
                      <Edit2 className="h-6 w-6" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="group relative flex items-center gap-2">
              {isAdmin && isEditingSubtitle ? (
                <div className="flex items-center gap-1 animate-in fade-in zoom-in duration-200 w-full">
                  <Input 
                    value={tempSubtitle}
                    onChange={(e) => setTempSubtitle(e.target.value)}
                    className="h-10 w-full text-lg font-medium border-primary/30 rounded-lg"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveSubtitle();
                      if (e.key === 'Escape') setIsEditingSubtitle(false);
                    }}
                  />
                  <button className="text-green-500 hover:text-green-600 transition-colors p-2" onClick={handleSaveSubtitle}>
                    <Check className="h-5 w-5" />
                  </button>
                  <button className="text-destructive hover:text-destructive/80 transition-colors p-2" onClick={() => setIsEditingSubtitle(false)}>
                    <X className="h-5 w-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <p className="text-lg text-muted-foreground/80 font-medium">
                    {appearance.catalogSubtitle || 'Calidad excepcional y diseño en cada detalle.'}
                  </p>
                  {isAdmin && (
                    <button 
                      onClick={() => setIsEditingSubtitle(true)}
                      className="p-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-primary/10 rounded-full text-primary hover:bg-primary/20"
                      title="Editar subtítulo"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-primary/40" />
              <Input 
                placeholder="¿Qué estás buscando hoy?" 
                className="pl-12 w-full h-14 rounded-2xl bg-white/80 dark:bg-black/20 border-none shadow-sm focus-visible:ring-primary/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Categories Section */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4 text-xs font-black uppercase tracking-widest text-primary/60">
            <Tag className="h-3 w-3" /> Filtrar por categoría
          </div>
          <div className="flex flex-wrap gap-2 md:gap-3">
            <Button
              variant="ghost"
              onClick={() => setSelectedCategory(null)}
              className={cn(
                "rounded-full px-6 h-10 text-xs font-black uppercase tracking-tighter transition-all border-none",
                !selectedCategory 
                  ? "bg-primary text-white shadow-lg" 
                  : "bg-white/50 dark:bg-white/5 text-muted-foreground hover:bg-primary/10"
              )}
            >
              Todas
            </Button>
            {categoriesLoading ? (
              [...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-24 rounded-full" />
              ))
            ) : (
              categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant="ghost"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={cn(
                    "rounded-full px-6 h-10 text-xs font-black uppercase tracking-tighter transition-all border-none",
                    selectedCategory === cat.name 
                      ? "bg-primary text-white shadow-lg" 
                      : "bg-white/50 dark:bg-white/5 text-muted-foreground hover:bg-primary/10"
                  )}
                >
                  {cat.name}
                </Button>
              ))
            )}
          </div>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-10">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/5] w-full rounded-[2.5rem]" />
                <Skeleton className="h-6 w-3/4 rounded-full" />
                <Skeleton className="h-4 w-1/2 rounded-full" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-10">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onEdit={() => {}} 
                onDelete={() => {}} 
                isAdmin={isAdmin}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white/40 dark:bg-black/20 rounded-[3rem] border border border-primary/20">
            <div className="bg-white dark:bg-white/5 p-10 rounded-full shadow-xl mb-8">
              <Search className="h-12 w-12 text-primary/20" />
            </div>
            <h3 className="text-2xl font-bold mb-3">Sin resultados</h3>
            <p className="text-muted-foreground max-w-sm mx-auto font-medium">
              No encontramos lo que buscas en esta categoría. Intenta con otras palabras clave o categorías.
            </p>
          </div>
        )}
      </main>

      <footer className="container mx-auto px-4 py-16 border-t border-primary/10 text-center">
        <div className="text-primary font-black mb-4 tracking-tighter uppercase">{appearance.logoText}</div>
        <p className="text-sm text-muted-foreground">Copyright {appearance.logoText} 2026</p>
      </footer>
    </div>
  );
}
