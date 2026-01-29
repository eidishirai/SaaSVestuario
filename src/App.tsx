import { motion } from 'framer-motion';
import { ShoppingBag, Sparkles, Zap, Smartphone, ChevronRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function App() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] selection:bg-emerald-500 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-10 h-24 flex items-center justify-between mix-blend-difference invert">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white" />
          <span className="font-black tracking-tighter uppercase italic text-xl">Antigravity</span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-[10px] font-black uppercase tracking-[0.3em]">
          <a href="#features" className="hover:opacity-50 transition-opacity">Tecnologia</a>
          <a href="#demo" className="hover:opacity-50 transition-opacity">Demonstração</a>
          <Link to="/auth" className="px-6 py-3 border border-white hover:bg-white hover:text-black transition-all">Começar Agora</Link>
        </div>
      </nav>

      {/* Hero Section - AURA EDITORIAL */}
      <section className="relative min-h-screen flex flex-col md:flex-row overflow-hidden border-b border-black/5">
        {/* Left: Product Visual */}
        <div className="w-full md:w-[60%] h-[60vh] md:h-screen relative overflow-hidden group">
          <motion.img 
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            src="/assets/images/hero.png" 
            alt="Fashion Editorial"
            className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-1000"
          />
          <div className="absolute inset-0 bg-black/5" />
        </div>

        {/* Right: Asymmetric Text */}
        <div className="w-full md:w-[40%] flex flex-col justify-center p-10 md:p-20 space-y-12">
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
          >
            <h1 className="font-editorial text-fluid-hero leading-[0.85] tracking-tighter mb-8">
              A Nova <br /> <span className="text-emerald-500 italic">Identidade</span> <br /> do Varejo.
            </h1>
            <p className="text-xl text-slate-500 font-serif leading-relaxed max-w-sm mb-12">
              Transforme sua loja de roupas em uma vitrine digital de luxo. Automação com IA, design editorial e checkout expresso.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                to="/auth" 
                className="px-10 py-5 bg-black text-white font-black text-xs uppercase tracking-[0.3em] hover:bg-emerald-600 transition-all text-center"
              >
                Criar Minha Loja
              </Link>
              <a 
                href="#demo" 
                className="px-10 py-5 border border-black font-black text-xs uppercase tracking-[0.3em] hover:bg-black hover:text-white transition-all text-center flex items-center justify-center gap-2"
              >
                Ver Demo <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </motion.div>

          <div className="absolute bottom-10 right-10 hidden lg:block">
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-300">
              <span>Scroll to explore</span>
              <div className="w-20 h-px bg-slate-300" />
            </div>
          </div>
        </div>
      </section>

      {/* IA Showcase Section - SHOW, DON'T TELL */}
      <section id="demo" className="py-40 px-6 md:px-20 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div className="space-y-8 order-2 md:order-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase text-[10px] font-black tracking-widest">
              <Sparkles className="w-4 h-4" /> 
              Inteligência Artificial Nativa
            </div>
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none italic">
              Venda mais, <br /> trabalhe <span className="text-emerald-500">menos.</span>
            </h2>
            <p className="text-slate-500 text-lg max-w-md italic font-serif">
              Nossa IA analisa suas fotos instantaneamente. Títulos, descrições e precificação automática para você focar no que importa.
            </p>
            
            <ul className="space-y-4 pt-10">
              {[
                "Auto-Tagging de Produtos",
                "Descrições Persuasivas Geradas por IA",
                "Sugestão de Preços Inteligente",
                "SEO Otimizado em segundos"
              ].map((item, i) => (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4 text-sm font-bold uppercase tracking-widest group"
                >
                  <div className="w-6 h-6 border border-black flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 transition-colors">
                    <Check className="w-3 h-3 group-hover:text-white" />
                  </div>
                  {item}
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Animated AI Scan Visual */}
          <div className="order-1 md:order-2">
            <div className="aspect-[4/5] bg-slate-100 relative overflow-hidden shadow-2xl group">
              <img 
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1000" 
                alt="AI Demo" 
                className="w-full h-full object-cover"
              />
              {/* Scan Bar */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)] z-20"
              />
              {/* Overlay Tags Appearing */}
              <div className="absolute inset-0 p-8 flex flex-col justify-center items-end space-y-4">
                {[
                  { label: "Título", value: "Conjunto Minimalist Bone", delay: 1 },
                  { label: "Categoria", value: "Premium Editorial", delay: 2 },
                  { label: "Preço Sugerido", value: "R$ 499,00", delay: 3 },
                ].map((tag, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: tag.delay, duration: 0.5 }}
                    className="bg-white/90 backdrop-blur-xl p-4 border border-black/5 shadow-xl w-64 translate-x-10 hover:translate-x-0 transition-transform"
                  >
                    <div className="text-[10px] font-black uppercase text-slate-400 mb-1">{tag.label}</div>
                    <div className="text-xs font-black uppercase tracking-widest">{tag.value}</div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section - Mobile First Emphasis */}
      <section id="features" className="py-40 px-6 md:px-20 bg-black text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-32">
          <div className="text-center space-y-6">
            <h2 className="text-5xl md:text-8xl font-black uppercase tracking-tighter italic">Infraestrutura <br /> de Elite.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-1px bg-white/10 border border-white/10">
            {[
              { icon: <Zap className="w-8 h-8" />, title: "Checkout Expresso", desc: "Pagamentos em 2 cliques integrados via Mercado Pago." },
              { icon: <Smartphone className="w-8 h-8" />, title: "Mobile First", desc: "Sua loja perfeita em qualquer tela. Sem exceções." },
              { icon: <ShoppingBag className="w-8 h-8" />, title: "Gestão Ágil", desc: "Gerencie estoque e pedidos do seu celular, de onde estiver." }
            ].map((f, i) => (
              <div key={i} className="p-12 space-y-6 bg-black hover:bg-emerald-950 transition-colors duration-500">
                <div className="text-emerald-500">{f.icon}</div>
                <h3 className="text-2xl font-black uppercase tracking-tight italic">{f.title}</h3>
                <p className="text-slate-500 text-sm italic font-serif leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Background Text */}
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 opacity-[0.03] pointer-events-none select-none overflow-hidden whitespace-nowrap">
          <span className="text-[30rem] font-black uppercase italic italic tracking-tighter">ELITE ELITE ELITE</span>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-6 md:px-20 bg-[#FAF9F6]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-6">
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter">Investimento</h2>
            <p className="text-xl text-slate-500 font-serif italic">Escolha o plano que escala com sua marca.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Monthly Plan */}
            <div className="p-10 border border-slate-200 bg-white hover:border-black transition-colors group relative overflow-hidden">
              <div className="space-y-6 relative z-10">
                <div className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Mensal</div>
                <div className="text-5xl font-black tracking-tighter">
                  R$ 79<span className="text-lg text-slate-400 font-serif italic">/mês</span>
                </div>
                <p className="text-slate-500 font-serif leading-relaxed text-sm">Ideal para quem está validando sua marca e precisa de agilidade.</p>
                
                <ul className="space-y-4 pt-4 border-t border-slate-100">
                  <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider text-slate-600">
                    <Check className="w-4 h-4 text-emerald-500" />
                    1 Loja
                  </li>
                  <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider text-slate-600">
                    <Check className="w-4 h-4 text-emerald-500" />
                    Até 500 Produtos
                  </li>
                  <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider text-slate-600">
                    <Check className="w-4 h-4 text-emerald-500" />
                    Checkout Transparente
                  </li>
                </ul>

                <Link 
                  to="/auth" 
                  className="block w-full py-4 border border-black text-center font-black text-xs uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all mt-8"
                >
                  Começar Mensal
                </Link>
              </div>
            </div>

            {/* Annual Plan - Featured */}
            <div className="p-10 bg-black text-white relative overflow-hidden group">
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black uppercase px-4 py-1 tracking-widest">
                Melhor Valor
              </div>
              
              <div className="space-y-6 relative z-10">
                <div className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400">Anual</div>
                <div className="text-5xl font-black tracking-tighter">
                  R$ 499<span className="text-lg text-slate-500 font-serif italic">/ano</span>
                </div>
                <p className="text-slate-400 font-serif leading-relaxed text-sm">Para marcas consolidadas. Economize 47% comparado ao mensal.</p>
                
                <ul className="space-y-4 pt-4 border-t border-white/10">
                  <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-black">
                      <Check className="w-3 h-3" />
                    </div>
                    Tudo do Mensal
                  </li>
                  <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-black">
                      <Check className="w-3 h-3" />
                    </div>
                    Domínio Personalizado (em breve)
                  </li>
                  <li className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider">
                    <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-black">
                      <Check className="w-3 h-3" />
                    </div>
                    Suporte Prioritário
                  </li>
                </ul>

                <Link 
                  to="/auth" 
                  className="block w-full py-4 bg-emerald-500 text-black text-center font-black text-xs uppercase tracking-[0.2em] hover:bg-emerald-400 transition-all mt-8"
                >
                  Garantir Oferta
                </Link>
              </div>
              
              {/* Background Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 to-transparent pointer-events-none" />
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">
              Teste grátis por 7 dias. Sem compromisso.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-10 border-t border-black/5 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-black" />
            <span className="font-black tracking-tighter uppercase italic text-lg">Antigravity</span>
          </div>
          <div className="flex gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <a href="#" className="hover:text-black">Termos</a>
            <a href="#" className="hover:text-black">Privacidade</a>
            <a href="#" className="hover:text-black">Instagram</a>
          </div>
          <p className="text-[10px] font-mono text-slate-300">© 2026 ANTIGRAVITY SAAS. ALL RIGHTS RESERVED.</p>
        </div>
      </footer>
    </div>
  );
}
