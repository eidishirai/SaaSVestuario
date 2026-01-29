import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTenant, TenantProvider } from '../hooks/useTenant';
import { useCart, CartProvider } from '../hooks/useCart';
import { ShoppingBag, X, Trash2, ArrowRight, Loader2, CheckCircle, Search, Menu, Mail } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { themes } from '../config/themes';

function StorefrontContent() {
  const { tenant, loading, error } = useTenant();
  const { items, addItem, total, removeItem, clearCart } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');

  const theme = useMemo(() => {
    const themeId = (tenant as any)?.theme_id || 'editorial';
    return themes[themeId] || themes.editorial;
  }, [tenant]);

  const themeStyles = useMemo(() => ({
    '--theme-primary': tenant?.primary_color || theme.colors.accent,
    '--theme-bg': theme.colors.background,
    '--theme-text': theme.colors.text,
    '--theme-subtle': theme.colors.subtle,
    '--theme-radius': theme.styles.borderRadius,
    '--font-display': theme.fonts.display,
    '--font-body': theme.fonts.body,
  } as React.CSSProperties), [tenant, theme]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => activeFilter === 'all' || p.condition === activeFilter);
  }, [products, activeFilter]);

  useEffect(() => {
    async function fetchProducts() {
      if (!tenant) return;
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });
      if (data) setProducts(data);
    }
    fetchProducts();
  }, [tenant]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-black animate-spin" />
      </div>
    );
  }

  if (error || !tenant) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <h1 className="text-8xl font-black text-white mb-4 tracking-tighter italic">404</h1>
        <p className="text-slate-400 mb-8 italic font-serif">A loja que você procura não está em nossa curadoria.</p>
        <Link to="/" className="px-10 py-4 bg-white text-slate-950 font-black text-xs uppercase tracking-[0.3em] hover:scale-105 transition-all">
          Voltar ao Início
        </Link>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen selection:bg-[var(--theme-primary)] selection:text-white transition-colors duration-500" 
      style={{ 
        ...themeStyles, 
        backgroundColor: 'var(--theme-bg)', 
        color: 'var(--theme-text)',
        fontFamily: 'var(--font-body)'
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap');
        
        :root {
          --font-manrope: 'Manrope', sans-serif;
        }
        .font-theme-display { font-family: var(--font-display); }
        .font-theme-body { font-family: var(--font-body); }
        .theme-radius { border-radius: var(--theme-radius) !important; }
      `}} />
      {/* Header */}
      {theme.id === 'modern' ? (
        <header className="sticky top-0 z-50 flex items-center justify-between border-b border-solid bg-[var(--theme-bg)]/80 backdrop-blur-md px-6 py-4 md:px-10 lg:px-20 transition-all duration-500" style={{ borderColor: 'rgb(from var(--theme-text) r g b / 0.1)' }}>
          <div className="flex items-center gap-4">
            <div className="flex size-10 items-center justify-center theme-radius text-white shadow-lg" style={{ backgroundColor: 'var(--theme-primary)' }}>
              {tenant.logo_url ? <img src={tenant.logo_url} className="w-6 h-6 object-contain" /> : <ShoppingBag className="w-5 h-5" />}
            </div>
            <h2 className="text-2xl font-bold font-theme-display tracking-tight" style={{ color: 'var(--theme-text)' }}>{tenant.name}</h2>
          </div>
          <nav className="hidden md:flex flex-1 justify-center gap-8 lg:gap-12">
            {['Novidades', 'Roupas', 'Acessórios', 'Coleções'].map(item => (
              <a key={item} href="#" className="font-theme-body hover:opacity-100 opacity-60 transition-all text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>{item}</a>
            ))}
          </nav>
          <div className="flex items-center justify-end gap-3 md:gap-4">
            <button className="flex size-10 items-center justify-center rounded-full hover:bg-black/5 transition-colors" style={{ color: 'var(--theme-text)' }}>
              <Search className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative flex size-10 items-center justify-center rounded-full hover:bg-black/5 transition-colors" 
              style={{ color: 'var(--theme-text)' }}
            >
              <ShoppingBag className="w-5 h-5" />
              {items.length > 0 && <span className="absolute top-2 right-2 size-2 rounded-full ring-2" style={{ backgroundColor: 'var(--theme-primary)', '--tw-ring-color': 'var(--theme-bg)' } as any}></span>}
            </button>
            <button className="md:hidden flex size-10 items-center justify-center rounded-full hover:bg-black/5 transition-colors" style={{ color: 'var(--theme-text)' }}>
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>
      ) : (
        <header className="fixed top-0 left-0 right-0 z-40 backdrop-blur-xl border-b transition-colors duration-500" style={{ backgroundColor: 'rgb(from var(--theme-bg) r g b / 0.8)', borderColor: 'rgb(from var(--theme-text) r g b / 0.1)' }}>
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {tenant.logo_url ? (
                <img src={tenant.logo_url} alt={tenant.name} className="h-10 w-auto" />
              ) : (
                <div className="w-10 h-10 flex items-center justify-center text-white font-black theme-radius shadow-lg" style={{ backgroundColor: 'var(--theme-primary)' }}>
                  {tenant.name.charAt(0)}
                </div>
              )}
              <h1 className="text-xl font-black tracking-tighter uppercase italic font-theme-display" style={{ color: 'var(--theme-text)' }}>{tenant.name}</h1>
            </div>
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 transition-all border group theme-radius"
              style={{ backgroundColor: 'rgb(from var(--theme-text) r g b / 0.05)', borderColor: 'rgb(from var(--theme-text) r g b / 0.05)' }}
            >
              <ShoppingBag className="w-6 h-6 transition-transform" style={{ color: 'var(--theme-text)' }} />
              {items.length > 0 && (
                <span 
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-black flex items-center justify-center shadow-lg animate-bounce"
                  style={{ backgroundColor: 'var(--theme-primary)', color: 'white' }}
                >
                  {items.length}
                </span>
              )}
            </button>
          </div>
        </header>
      )}

      {/* Hero Section */}
      <section className={cn(
        "relative overflow-hidden transition-all duration-700 pt-20",
        theme.id === 'modern' ? "max-w-[1440px] mx-auto px-4 md:px-10 lg:px-20 py-10" : "flex items-center justify-center text-center py-40 bg-zinc-50/50"
      )}>
        {theme.id === 'modern' ? (
          <div className="relative w-full overflow-hidden theme-radius shadow-xl min-h-[500px] md:min-h-[600px] flex items-center">
            {/* Background Image Container */}
            <div className="absolute inset-0 z-0">
              <div 
                className="w-full h-full bg-cover bg-center transition-transform duration-1000"
                style={{ 
                  backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.4)), url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=2070')`
                }} 
              />
            </div>
            <div className="relative z-10 p-8 md:p-16 lg:p-24 space-y-8 max-w-3xl">
              <span className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-widest theme-radius">Lançamento 2026</span>
              <motion.h2 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                className="text-white text-5xl md:text-7xl font-black font-theme-display leading-[1.1] tracking-tight drop-shadow-2xl"
              >
                Nova coleção.<br /> Essencial. <span style={{ color: 'var(--theme-primary)' }} className="drop-shadow-none">Atemporal.</span>
              </motion.h2>
              <p className="text-white/80 text-lg font-theme-body leading-relaxed max-w-lg">
                Descubra a elegância da simplicidade com peças desenhadas para durar além das estações.
              </p>
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group flex items-center gap-3 bg-white text-black px-10 py-5 font-black text-sm uppercase tracking-widest transition-all theme-radius shadow-2xl hover:bg-[var(--theme-primary)] hover:text-white"
              >
                Ver coleção
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 space-y-12 max-w-5xl px-6">
            <motion.h2 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[12vw] font-black uppercase tracking-tighter italic leading-[0.8] font-theme-display"
              style={{ color: 'var(--theme-text)' }}
            >
              Moda que <br /> <span style={{ color: 'var(--theme-primary)' }}>Transforma</span>
            </motion.h2>
            <p className="max-w-xl mx-auto text-xl italic font-theme-body leading-relaxed opacity-70">
              Descubra as melhores peças curadas especialmente para você na {tenant.name}. <br /> <span className="opacity-50 text-sm font-theme-body uppercase tracking-[0.2em] font-black not-italic">Coleção 2026 // {tenant.slug}</span>
            </p>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-16 py-6 text-white font-black text-xs uppercase tracking-[0.4em] shadow-2xl transition-all theme-radius border border-black/10"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            >
              Explorar Curadoria
            </motion.button>
          </div>
        )}
        
        {/* Background Accents (Only for Editorial) */}
        {theme.id === 'editorial' && (
          <div className="absolute top-0 right-0 w-[500px] h-[500px] blur-[150px] opacity-20 -z-10" style={{ backgroundColor: 'var(--theme-primary)' }} />
        )}
      </section>

      {/* Featured Categories (Only for Modern) */}
      {theme.id === 'modern' && (
        <section className="w-full max-w-[1440px] mx-auto px-4 md:px-10 lg:px-20 py-10 md:py-16">
          <div className="flex flex-col gap-6 md:gap-10">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl md:text-3xl font-bold font-theme-display tracking-tight" style={{ color: 'var(--theme-text)' }}>Categorias em Destaque</h2>
              <a href="#" className="hidden sm:flex items-center gap-1 text-sm font-bold opacity-60 hover:opacity-100 transition-all font-theme-body">
                Ver todas <ArrowRight className="w-4 h-4" />
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 text-white">
              {[
                { name: 'Alfaiataria', img: 'https://images.unsplash.com/photo-1594932224491-ca2943e7b241?auto=format&fit=crop&q=80&w=800' },
                { name: 'Malhas', img: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&q=80&w=800' },
                { name: 'Acessórios', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800' }
              ].map((cat, idx) => (
                <a key={idx} href="#" className="group relative overflow-hidden theme-radius aspect-[3/4] sm:aspect-[4/5] lg:aspect-[3/4]">
                  <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: `url(${cat.img})` }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60" />
                  <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full">
                    <p className="text-2xl font-bold mb-2 font-theme-display leading-tight">{cat.name}</p>
                    <span className="inline-flex items-center text-sm font-medium border-b border-transparent group-hover:border-white transition-all font-theme-body">Explorar</span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products Grid */}
      <section className={cn(
        "max-w-7xl mx-auto px-6 py-20 transition-all duration-500",
        theme.id === 'modern' ? "max-w-[1440px] px-4 md:px-10 lg:px-20" : ""
      )}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <div className="space-y-4">
            <h3 className="text-4xl font-black tracking-tighter uppercase italic font-theme-display" style={{ color: 'var(--theme-text)' }}>
              {theme.id === 'modern' ? 'Destaques da Temporada' : 'Curadoria Premium'}
            </h3>
            <div className="flex gap-2">
              {['all', 'new', 'used'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    "px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all theme-radius border",
                    activeFilter === filter 
                      ? "theme-radius" 
                      : "bg-transparent border-transparent opacity-40 hover:opacity-100"
                  )}
                  style={{ 
                    backgroundColor: activeFilter === filter ? 'var(--theme-primary)' : 'transparent',
                    color: activeFilter === filter ? 'white' : 'var(--theme-text)',
                    borderColor: activeFilter === filter ? 'var(--theme-primary)' : 'transparent'
                  }}
                >
                  {filter === 'all' ? 'Ver Tudo' : filter === 'new' ? 'Novos' : 'Usados'}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-[0.2em] opacity-30 font-theme-body">
            <span>Scroll for more</span>
            <div className="w-12 h-px bg-current" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
          {filteredProducts.map((product) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="group cursor-pointer space-y-4"
              onClick={() => addItem({
                id: product.id,
                title: product.title,
                price: product.price,
                image: product.image_urls[0]
              })}
            >
              <div className="relative aspect-[3/4] overflow-hidden theme-radius bg-zinc-100 shadow-sm">
                <img 
                  src={product.image_urls[0]} 
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span 
                    className="px-3 py-1 text-[8px] font-black uppercase tracking-widest text-white theme-radius shadow-lg"
                    style={{ backgroundColor: product.condition === 'new' ? 'var(--theme-primary)' : '#f59e0b' }}
                  >
                    {product.condition === 'new' ? 'New In' : 'Vintage'}
                  </span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); addItem(product); }}
                  className="w-full py-4 font-black text-[10px] uppercase tracking-widest transition-all border group theme-radius"
                  style={{ backgroundColor: 'transparent', color: 'var(--theme-text)', borderColor: 'rgb(from var(--theme-text) r g b / 0.1)' }}
                >
                  <span className="group-hover:opacity-0 transition-opacity">Adicionar à Sacola</span>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white" style={{ backgroundColor: 'var(--theme-primary)' }}>
                    Comprar Agora
                  </div>
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <h4 className="text-sm font-black uppercase tracking-tight font-theme-display" style={{ color: 'var(--theme-text)' }}>{product.title}</h4>
                  <p className="text-sm font-black font-theme-body" style={{ color: 'var(--theme-text)' }}>R$ {product.price}</p>
                </div>
                <p className="text-[10px] uppercase tracking-widest font-theme-body opacity-50" style={{ color: 'var(--theme-text)' }}>
                  {product.condition === 'new' ? 'Coleção 2026' : 'Peça Exclusiva'}
                </p>
              </div>
            </motion.div>
          ))}

          {filteredProducts.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4">
              <ShoppingBag className="w-20 h-20 text-slate-900 mx-auto" />
              <p className="text-slate-600 font-black text-xl uppercase tracking-tighter italic">Nenhum produto encontrado.</p>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className={cn(
        "w-full py-16 md:py-24 transition-all duration-500",
        theme.id === 'modern' ? "bg-slate-100/50" : "bg-zinc-50 border-y"
      )}>
        <div className="max-w-[1440px] mx-auto px-4 md:px-10 flex flex-col items-center text-center gap-6">
          <Mail className="w-10 h-10 opacity-20" style={{ color: 'var(--theme-text)' }} />
          <h2 className="text-3xl md:text-4xl font-black tracking-tight font-theme-display" style={{ color: 'var(--theme-text)' }}>Fique por dentro</h2>
          <p className="max-w-md text-base md:text-lg font-theme-body opacity-50" style={{ color: 'var(--theme-text)' }}>
            Cadastre-se para receber novidades sobre coleções exclusivas e ofertas especiais.
          </p>
          <form className="flex flex-col sm:flex-row w-full max-w-md gap-3 mt-4">
            <input 
              className="flex-1 h-12 px-6 theme-radius border bg-white focus:outline-none focus:ring-2 font-theme-body transition-all" 
              placeholder="Seu melhor e-mail" 
              style={{ color: 'var(--theme-text)', borderColor: 'rgb(from var(--theme-text) r g b / 0.1)', '--tw-ring-color': 'var(--theme-primary)' } as any}
              required 
              type="email"
            />
            <button 
              className="h-12 px-8 font-black uppercase tracking-widest text-[10px] theme-radius transition-all hover:scale-[1.02] shadow-xl text-white" 
              style={{ backgroundColor: 'var(--theme-primary)' }}
              type="button"
            >
              Inscrever
            </button>
          </form>
        </div>
      </section>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsCartOpen(false); setCheckoutStep('cart'); }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[50]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white z-[60] shadow-2xl flex flex-col border-l border-black/5"
            >
              <div className="p-8 border-b border-black/5 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-black uppercase italic tracking-tighter">Sua Sacola</h2>
                  <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Itens Selecionados</p>
                </div>
                <button onClick={() => { setIsCartOpen(false); setCheckoutStep('cart'); }} className="p-3 hover:bg-black/5 text-slate-400 group transition-all">
                  <X className="w-6 h-6 group-hover:rotate-90 transition-transform duration-300" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
                {checkoutStep === 'cart' && (
                  <div className="space-y-8">
                    {items.length === 0 ? (
                      <div className="text-center py-20">
                        <ShoppingBag className="w-16 h-16 text-slate-800 mx-auto mb-6 opacity-20" />
                        <p className="text-slate-500 italic font-serif">Sua sacola está vazia.</p>
                        <button 
                          onClick={() => setIsCartOpen(false)}
                          className="mt-6 text-xs text-emerald-400 font-black uppercase tracking-widest hover:underline"
                        >
                          Começar a Comprar
                        </button>
                      </div>
                    ) : (
                      items.map(item => (
                        <div key={item.id} className="flex gap-6 group">
                          <div className="w-24 h-24 bg-slate-950 rounded-2xl overflow-hidden border border-white/5 flex-shrink-0 relative">
                            {item.image ? (
                              <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-900 font-black text-xs uppercase rotate-12">No Pic</div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <h4 className="text-white font-bold truncate text-sm uppercase tracking-tight">{item.title}</h4>
                            <p className="text-lg font-black mt-1 italic" style={{ color: tenant.primary_color }}>
                              {item.quantity}x R$ {item.price.toFixed(2)}
                            </p>
                            <button 
                              onClick={() => removeItem(item.id)} 
                              className="w-fit text-[10px] text-slate-600 hover:text-red-400 font-black uppercase tracking-widest mt-2 flex items-center gap-1.5 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remover
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {checkoutStep === 'checkout' && (
                  <div className="space-y-8">
                    <button 
                      onClick={() => setCheckoutStep('cart')}
                      className="text-[10px] text-slate-500 hover:text-white flex items-center gap-2 font-black uppercase tracking-widest transition-colors mb-4"
                    >
                      ← Voltar para a sacola
                    </button>
                    <div>
                      <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-1">Pagamento</h3>
                      <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase italic">Preencha seus dados para finalizar</p>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">Seu Nome</label>
                        <input 
                          type="text" 
                          placeholder="Maria Silva"
                          value={customer.name}
                          onChange={e => setCustomer({...customer, name: e.target.value})}
                          className="w-full bg-white border border-black/10 p-5 text-black focus:outline-none focus:border-black transition-all font-medium placeholder:text-slate-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">Seu melhor E-mail</label>
                        <input 
                          type="email" 
                          placeholder="maria@exemplo.com"
                          value={customer.email}
                          onChange={e => setCustomer({...customer, email: e.target.value})}
                          className="w-full bg-white border border-black/10 p-5 text-black focus:outline-none focus:border-black transition-all font-medium placeholder:text-slate-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">WhatsApp / Telefone</label>
                        <input 
                          type="text" 
                          placeholder="(11) 99999-9999"
                          value={customer.phone}
                          onChange={e => setCustomer({...customer, phone: e.target.value})}
                          className="w-full bg-white border border-black/10 border-dashed p-5 text-black focus:outline-none focus:border-black transition-all font-medium placeholder:text-slate-200"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {checkoutStep === 'success' && (
                  <div className="text-center py-20 px-4 space-y-8 h-full flex flex-col justify-center">
                    <CheckCircle className="w-24 h-24 text-emerald-500 mx-auto" />
                    <div>
                      <h3 className="text-4xl font-black text-black uppercase italic tracking-tighter leading-none mb-4">Pedido <br /> <span className="text-emerald-600">Enviado!</span></h3>
                      <p className="text-slate-400 text-sm italic font-serif leading-relaxed">
                        Obrigado por comprar em <strong>{tenant.name}</strong>. <br /> Entraremos em contato via WhatsApp para combinar a entrega.
                      </p>
                    </div>
                    <button 
                      onClick={() => { setIsCartOpen(false); setCheckoutStep('cart'); }}
                      className="w-full py-5 border border-black text-black font-black text-xs uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all"
                    >
                      Voltar para a Vitrine
                    </button>
                  </div>
                )}
              </div>

              {items.length > 0 && checkoutStep !== 'success' && (
                <div className="p-8 bg-white border-t border-black/5 space-y-6">
                  <div className="flex justify-between items-end">
                    <div className="flex flex-col">
                      <span className="text-lg font-black text-black italic">Total Geral</span>
                      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Sem taxas de entrega</span>
                    </div>
                    <div className="text-4xl font-black italic tracking-tight" style={{ color: tenant.primary_color }}>
                      R$ {total.toFixed(2)}
                    </div>
                  </div>
                  
                  {checkoutStep === 'cart' ? (
                    <button 
                      onClick={() => setCheckoutStep('checkout')}
                      className="w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 text-white shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
                      style={{ backgroundColor: tenant.primary_color }}
                    >
                      Seguir para Pagamento
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={async () => {
                        if (!customer.name || !customer.email) return alert("Por favor, preencha seus dados.");
                        setIsSubmitting(true);
                        try {
                          const { error: orderError } = await (supabase.from('orders') as any).insert({
                            tenant_id: (tenant as any).id,
                            customer_name: customer.name,
                            customer_email: customer.email,
                            customer_phone: customer.phone,
                            total_amount: total,
                            items: items, // JSONB
                            status: 'pending'
                          });
                          if (orderError) throw orderError;
                          clearCart();
                          setCheckoutStep('success');
                        } catch (err) {
                          alert("Erro ao processar pedido. Tente novamente.");
                        } finally {
                          setIsSubmitting(false);
                        }
                      }}
                      disabled={isSubmitting}
                      className="w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 text-white shadow-2xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                      style={{ backgroundColor: tenant.primary_color }}
                    >
                      {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirmar Meu Pedido"}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      {theme.id === 'modern' ? (
        <footer className="w-full border-t bg-[var(--theme-bg)] py-12 px-6 md:px-20 transition-all duration-500" style={{ borderColor: 'rgb(from var(--theme-text) r g b / 0.1)' }}>
          <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2 text-[var(--theme-text)]">
              <ShoppingBag className="w-6 h-6" style={{ color: 'var(--theme-primary)' }} />
              <span className="font-black text-xl tracking-tighter uppercase font-theme-display">
                {tenant.name}
              </span>
            </div>
            <div className="text-sm font-theme-body opacity-40 text-center" style={{ color: 'var(--theme-text)' }}>
              © 2026 {tenant.name}. Todos os direitos reservados.
            </div>
            <div className="flex gap-8 font-black text-[10px] uppercase tracking-widest font-theme-body">
              {['Instagram', 'Facebook', 'Pinterest'].map(social => (
                <a key={social} href="#" className="hover:opacity-100 opacity-40 transition-opacity" style={{ color: 'var(--theme-text)' }}>
                  {social.slice(0, 2)}
                </a>
              ))}
            </div>
          </div>
        </footer>
      ) : (
        <footer className="py-20 border-t transition-colors duration-500" style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'rgb(from var(--theme-text) r g b / 0.1)' }}>
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
            <div className="col-span-1 md:col-span-1 space-y-6">
              <h4 className="text-xl font-black uppercase italic tracking-tighter font-theme-display" style={{ color: 'var(--theme-text)' }}>{tenant.name}</h4>
              <p className="text-sm italic font-theme-body leading-relaxed opacity-50">
                Transformando a moda em algo circular e sustentável. Peças curadas com alma e história.
              </p>
            </div>
            <div className="space-y-6">
              <h5 className="text-[10px] font-black uppercase tracking-[0.3em] font-theme-body opacity-30">Menu</h5>
              <ul className="space-y-4 text-xs font-black uppercase tracking-widest opacity-60 font-theme-body">
                <li><a href="#" className="hover:opacity-100 transition-opacity" style={{ color: 'var(--theme-text)' }}>Novidades</a></li>
                <li><a href="#" className="hover:opacity-100 transition-opacity" style={{ color: 'var(--theme-text)' }}>Coleções</a></li>
                <li><a href="#" className="hover:opacity-100 transition-opacity" style={{ color: 'var(--theme-text)' }}>Sobre Nós</a></li>
              </ul>
            </div>
            <div className="space-y-6">
              <h5 className="text-[10px] font-black uppercase tracking-[0.3em] font-theme-body opacity-30">Ajuda</h5>
              <ul className="space-y-4 text-xs font-black uppercase tracking-widest opacity-60 font-theme-body">
                <li><a href="#" className="hover:opacity-100 transition-opacity" style={{ color: 'var(--theme-text)' }}>Entregas</a></li>
                <li><a href="#" className="hover:opacity-100 transition-opacity" style={{ color: 'var(--theme-text)' }}>Trocas</a></li>
                <li><a href="#" className="hover:opacity-100 transition-opacity" style={{ color: 'var(--theme-text)' }}>Privacidade</a></li>
              </ul>
            </div>
            <div className="space-y-6">
              <button 
                className="w-full py-4 border text-[10px] font-black uppercase tracking-widest transition-all theme-radius underline decoration-2"
                style={{ color: 'var(--theme-text)', borderColor: 'rgb(from var(--theme-text) r g b / 0.1)', textDecorationColor: 'var(--theme-primary)' }}
              >
                Falar com Vendedor
              </button>
              <p className="text-[9px] font-mono text-center md:text-left uppercase opacity-20" style={{ color: 'var(--theme-text)' }}>
                © 2026 {tenant.name}. <br /> Powered by Antigravity SaaS.
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function StorefrontPage() {
  return (
    <TenantProvider>
      <CartProvider>
        <StorefrontContent />
      </CartProvider>
    </TenantProvider>
  );
}
