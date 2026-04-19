
"use client"

import { ShoppingCart, ShoppingBag, X, MessageCircle, Plus, Minus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Badge } from '@/components/ui/badge';
import { useCartStore } from '@/hooks/use-cart-store';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';

export function CartSheet() {
  const { items, totalItems, totalPrice, updateQuantity, removeItem } = useCartStore();

  const handleWhatsAppCheckout = () => {
    const itemsList = items.map(item => 
      `- ${item.name} (${item.quantity}x) - $${(item.price * item.quantity).toLocaleString()}`
    ).join('\n');
    
    const message = encodeURIComponent(
      `¡Hola! Me gustaría realizar este pedido:\n\n${itemsList}\n\n*Total: $${totalPrice.toLocaleString()}*\n\n¿Me confirman disponibilidad? ✨`
    );
    
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full hover:bg-primary/10 transition-colors">
          <ShoppingCart className="h-5 w-5 text-primary" />
          {totalItems > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-primary text-white border-2 border-background rounded-full text-[10px] animate-in zoom-in">
              {totalItems}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md border-none glass-morphism rounded-l-[3rem] flex flex-col p-0 overflow-hidden">
        <SheetHeader className="p-8 pb-4">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-primary/10 w-12 h-12 rounded-2xl flex items-center justify-center">
              <ShoppingBag className="h-6 w-6 text-primary" />
            </div>
            <div>
              <SheetTitle className="text-2xl font-black text-primary tracking-tight">MI CARRITO</SheetTitle>
              <SheetDescription className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                {totalItems} artículos seleccionados
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-grow px-8">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-center space-y-6">
              <div className="bg-secondary/50 p-10 rounded-full">
                <ShoppingCart className="h-12 w-12 text-primary/20" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Carrito vacío</h3>
                <p className="text-muted-foreground font-medium max-w-[250px]">
                  ¡Explora nuestra colección y añade algo que te encante!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 py-4">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 group">
                  <div className="relative h-24 w-20 rounded-2xl overflow-hidden bg-white shadow-sm shrink-0">
                    <Image 
                      src={item.imageUrl} 
                      alt={item.name} 
                      fill 
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-between flex-grow py-1">
                    <div>
                      <h4 className="font-bold text-foreground line-clamp-1">{item.name}</h4>
                      <p className="text-primary font-black text-sm">
                        ${item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1 bg-secondary/50 rounded-xl p-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-lg hover:bg-white"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-6 text-center text-xs font-black">{item.quantity}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-7 w-7 rounded-lg hover:bg-white"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive/40 hover:text-destructive hover:bg-destructive/10 rounded-xl"
                        onClick={() => removeItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {items.length > 0 && (
          <div className="p-8 bg-white/50 backdrop-blur-md border-t border-primary/5 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground font-bold">Total estimado</span>
              <span className="text-2xl font-black text-primary">${totalPrice.toLocaleString()}</span>
            </div>
            <Button 
              onClick={handleWhatsAppCheckout}
              className="w-full h-16 rounded-[2rem] bg-[#25D366] hover:bg-[#128C7E] shadow-[0_15px_30px_rgba(37,211,102,0.3)] flex items-center justify-center gap-3 text-lg font-black text-white border-none transition-all hover:-translate-y-1"
            >
              <MessageCircle className="h-6 w-6 fill-white" />
              Finalizar por WhatsApp
            </Button>
            <p className="text-[10px] text-center text-muted-foreground font-bold uppercase tracking-widest">
              Te atenderemos personalmente al instante
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
