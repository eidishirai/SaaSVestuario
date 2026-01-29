import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Package, 
  Settings, 
  LogOut, 
  Plus, 
  Store, 
  TrendingUp, 
  Users, 
  ShoppingBag,
  Palette,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Edit2,
  X,
  Sparkles,
  DollarSign,
  Tag as TagIcon,
  ChevronRight
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { generateProductDescription } from '../lib/gemini';
import { CreditCard, CheckCircle2, Clock, AlertTriangle, ExternalLink, ScrollText, Check, Copy } from 'lucide-react';
import { themes } from '../config/themes';
import { CloudinaryUploadWidget } from '../components/CloudinaryUploadWidget';
import { createSubscriptionPreference } from '../services/payment';

type Tab = 'overview' | 'products' | 'appearance' | 'settings' | 'billing' | 'orders';
type Product = {
  id: string;
  tenant_id: string;
  title: string;
  description: string;
  price: number;
  condition: 'new' | 'used';
  image_urls: string[];
  created_at: string;
};

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [tenant, setTenant] = useState<any>(null);
  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function getProfile() {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        window.location.href = '/auth';
        return;
      }

      setUser(session.user);

      // Fetch tenant associated with user
      const { data: tenantData } = await supabase
        .from('tenants')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (tenantData) {
        setTenant(tenantData);
        fetchProducts((tenantData as any).id);
      } else {
        setIsTenantModalOpen(true);
      }
      
      setLoading(false);
    }

    getProfile();
  }, []);

  async function fetchProducts(tenantId: string) {
    const { data: productsData } = await supabase
      .from('products')
      .select('*')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });

    if (productsData) setProducts(productsData);
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const handleCreateTenant = async (name: string, slug: string) => {
    if (!user) return;
    
    const { data, error } = await (supabase
      .from('tenants') as any)
      .insert({ 
        name, 
        slug, 
        owner_id: user.id,
        primary_color: '#10b981' 
      })
      .select()
      .single();

    if (error) alert(error.message);
    else {
      setTenant(data);
      setIsTenantModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex text-slate-300">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 border-r border-slate-800 flex flex-col pt-8">
        <div className="px-6 mb-10 flex items-center gap-2">
          <Store className="w-8 h-8 text-emerald-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Admin Panel
          </span>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <SidebarLink 
            icon={<LayoutDashboard className="w-5 h-5" />} 
            label="Visão Geral" 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')} 
          />
          <SidebarLink 
            icon={<Package className="w-5 h-5" />} 
            label="Meus Produtos" 
            active={activeTab === 'products'} 
            onClick={() => setActiveTab('products')} 
          />
          <SidebarLink 
            icon={<ScrollText className="w-5 h-5" />} 
            label="Pedidos" 
            active={activeTab === 'orders'} 
            onClick={() => setActiveTab('orders')} 
          />
          <SidebarLink 
            icon={<Palette className="w-5 h-5" />} 
            label="Aparência" 
            active={activeTab === 'appearance'} 
            onClick={() => setActiveTab('appearance')} 
          />
          <SidebarLink 
            icon={<Settings className="w-5 h-5" />} 
            label="Configurações" 
            active={activeTab === 'settings'} 
            onClick={() => setActiveTab('settings')} 
          />
          <SidebarLink 
            icon={<CreditCard className="w-5 h-5" />} 
            label="Faturamento" 
            active={activeTab === 'billing'} 
            onClick={() => setActiveTab('billing')} 
          />
        </nav>

        <div className="p-4 mt-auto border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className="h-20 border-b border-slate-800 px-8 flex items-center justify-between bg-slate-950/50 backdrop-blur sticky top-0 z-10">
          <div>
            <h2 className="text-white font-bold text-lg">Olá, {tenant?.name || 'Lojista'}!</h2>
            <p className="text-xs text-slate-500">Bem-vindo de volta ao seu painel.</p>
          </div>
          
          <div className="flex items-center gap-4">
            {tenant && (
              <a 
                href={`/s/${tenant.slug}`} 
                target="_blank" 
                className="text-xs text-emerald-400 hover:text-emerald-300 underline font-medium"
              >
                Ver minha loja online
              </a>
            )}
            <div className="w-10 h-10 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center">
              <span className="text-white font-bold">{user?.email?.charAt(0).toUpperCase()}</span>
            </div>
          </div>
        </header>

        <div className="p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && <OverviewTab tenant={tenant} productsCount={products.length} />}
            {activeTab === 'products' && (
              <ProductsTab 
                products={products} 
                onAdd={() => { setEditingProduct(null); setIsProductModalOpen(true); }}
                onEdit={(p) => { setEditingProduct(p); setIsProductModalOpen(true); }}
                onDelete={async (id) => {
                  const { error } = await supabase.from('products').delete().eq('id', id);
                  if (!error) setProducts(prev => prev.filter(p => p.id !== id));
                }}
              />
            )}
            {activeTab === 'appearance' && <AppearanceTab tenant={tenant} />}
            {activeTab === 'settings' && <SettingsTab tenant={tenant} />}
            {activeTab === 'billing' && <BillingTab tenant={tenant} user={user} />}
            {activeTab === 'orders' && <OrdersTab tenant={tenant} />}
          </AnimatePresence>
        </div>
      </main>

      {/* Modals */}
      {isTenantModalOpen && (
        <TenantSetupModal onSubmit={handleCreateTenant} />
      )}

      {isProductModalOpen && tenant && (
        <ProductModal 
          tenantId={tenant.id}
          product={editingProduct}
          onClose={() => setIsProductModalOpen(false)}
          onSave={() => {
            setIsProductModalOpen(false);
            fetchProducts(tenant.id);
          }}
        />
      )}
    </div>
  );
}

function SidebarLink({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
        active 
          ? "bg-emerald-600/10 text-emerald-400 border border-emerald-500/20" 
          : "text-slate-400 hover:text-white hover:bg-slate-800/50"
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function OverviewTab({ tenant, productsCount }: { tenant: any, productsCount: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<ShoppingBag />} label="Vendas Totais" value="R$ 0,00" color="text-emerald-400" />
        <StatCard icon={<Package />} label="Produtos Ativos" value={productsCount.toString()} color="text-cyan-400" />
        <StatCard icon={<Users />} label="Visitantes Hoje" value="0" color="text-purple-400" />
      </div>

      {!tenant && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-8 rounded-2xl text-center space-y-4">
          <Store className="w-12 h-12 text-emerald-400 mx-auto" />
          <h3 className="text-xl font-bold text-white">Crie sua Loja Virtual</h3>
          <p className="text-slate-400 max-w-md mx-auto">
            Você ainda não configurou os detalhes da sua loja. Comece agora para vender seus produtos.
          </p>
          <button className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-all">
            Configurar Minha Loja
          </button>
        </div>
      )}

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Atividade Recente
          </h3>
          <button className="text-xs text-slate-500 hover:text-white">Ver tudo</button>
        </div>
        <div className="text-center py-12 text-slate-600 italic">
          Nenhuma atividade registrada ainda.
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ icon, label, value, color }: { icon: any, label: string, value: string, color: string }) {
  return (
    <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
      <div className={cn("w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center mb-4", color)}>
        {icon}
      </div>
      <p className="text-slate-500 text-sm mb-1">{label}</p>
      <p className="text-2xl font-black text-white">{value}</p>
    </div>
  );
}

// Minimalist Product Tab
function ProductsTab({ products, onAdd, onEdit, onDelete }: { 
  products: Product[],
  onAdd: () => void,
  onEdit: (p: Product) => void,
  onDelete: (id: string) => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-white">Gerenciar Estoque</h3>
        <button 
          onClick={onAdd}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          Novo Produto
        </button>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-800/50 text-slate-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-medium">Produto</th>
              <th className="px-6 py-4 font-medium">Preço</th>
              <th className="px-6 py-4 font-medium">Estado</th>
              <th className="px-6 py-4 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.length === 0 ? (
              <tr>
                <td className="px-6 py-12 text-center text-slate-600 italic" colSpan={4}>
                  Nenhum produto cadastrado.
                </td>
              </tr>
            ) : (
              products.map(product => (
                <tr key={product.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-800 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-700">
                        {product.image_urls?.[0] ? (
                          <img src={product.image_urls[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-slate-600" />
                        )}
                      </div>
                      <div>
                        <div className="text-white font-medium">{product.title}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">{product.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-white font-bold">R$ {product.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 rounded text-[10px] font-bold uppercase",
                      product.condition === 'new' ? "bg-emerald-500/10 text-emerald-400" : "bg-orange-500/10 text-orange-400"
                    )}>
                      {product.condition === 'new' ? 'Novo' : 'Usado'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => onEdit(product)}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (confirm('Deseja excluir este produto?')) onDelete(product.id);
                        }}
                        className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// Modal Components
function TenantSetupModal({ onSubmit }: { onSubmit: (name: string, slug: string) => void }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-8 shadow-2xl"
      >
        <h3 className="text-2xl font-bold text-white mb-6">Configure Sua Loja</h3>
        <p className="text-slate-400 text-sm mb-8">Antes de começar, precisamos de alguns detalhes básicos da sua nova vitrine.</p>
        
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(name, slug); }} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2 font-mono uppercase tracking-tighter italic">Nome Comercial</label>
            <input 
              type="text" 
              value={name}
              onChange={e => {
                setName(e.target.value);
                setSlug(e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]/g, ''));
              }}
              required
              placeholder="Ex: Closet da Maria"
              className="w-full bg-slate-950/50 border border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2 font-mono uppercase tracking-tighter italic">URL da Loja</label>
            <div className="flex items-center bg-slate-950/50 border border-slate-700 rounded-xl overflow-hidden px-3">
              <span className="text-slate-600 text-sm py-3 pr-2 border-r border-slate-800">lojas.com/s/</span>
              <input 
                type="text" 
                value={slug}
                onChange={e => setSlug(e.target.value)}
                required
                className="flex-1 bg-transparent p-3 focus:outline-none text-emerald-400 font-mono"
              />
            </div>
          </div>
          <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 mt-4">
            Continuar para o Dashboard
            <ChevronRight className="w-5 h-5" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function ProductModal({ tenantId, product, onClose, onSave }: { 
  tenantId: string, 
  product: Product | null, 
  onClose: () => void,
  onSave: () => void
}) {
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [title, setTitle] = useState(product?.title || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price?.toString() || '');
  const [condition, setCondition] = useState<'new' | 'used'>(product?.condition || 'used');
  const [image, setImage] = useState<string | null>(product?.image_urls?.[0] || null);

  const handleAiAutoTag = async () => {
    if (!image) return;
    setAiLoading(true);
    try {
      const data = await generateProductDescription(image);
      setTitle(data.title);
      setDescription(data.description);
      if (data.suggested_price) setPrice(data.suggested_price.toString());
    } catch (err) {
      alert("Houve um erro ao usar a IA. Verifique sua chave API do Gemini no .env");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const payload: any = {
      tenant_id: tenantId,
      title,
      description,
      price: parseFloat(price),
      condition,
      image_urls: image ? [image] : [],
    };

    try {
      if (product) {
        await (supabase.from('products') as any).update(payload).eq('id', product.id);
      } else {
        await (supabase.from('products') as any).insert(payload);
      }
      onSave();
    } catch (err) {
      alert("Erro ao salvar produto");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-y-auto">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl my-auto"
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h3 className="text-xl font-bold text-white tracking-widest uppercase">{product ? 'Editar Produto' : 'Novo Produto'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Image Upload Area */}
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2 font-mono uppercase tracking-tighter italic">Imagem do Produto</label>
              <div className="aspect-square bg-slate-950 border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center overflow-hidden relative group">
                {image ? (
                  <>
                    <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <CloudinaryUploadWidget
                        onUploadSuccess={(url) => setImage(url)}
                        buttonText="Trocar Imagem"
                        buttonClassName="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-xs uppercase tracking-widest"
                        folder="loja-roupas/products"
                      />
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8">
                    <ImageIcon className="w-10 h-10 text-slate-700 mb-4" />
                    <CloudinaryUploadWidget
                      onUploadSuccess={(url) => setImage(url)}
                      buttonText="Upload de Imagem"
                      buttonClassName="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all text-xs uppercase tracking-widest"
                      folder="loja-roupas/products"
                    />
                    <p className="text-xs text-slate-500 uppercase font-black mt-4">JPG, PNG ou WEBP</p>
                  </div>
                )}
              </div>
              
              {image && (
                <button 
                  type="button"
                  onClick={handleAiAutoTag}
                  disabled={aiLoading}
                  className="w-full mt-4 flex items- center justify-center gap-2 py-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl hover:bg-emerald-500/20 transition-all disabled:opacity-50"
                >
                  {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span className="font-bold text-xs uppercase tracking-widest">Auto-Tagging com IA</span>
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1 font-mono uppercase tracking-tighter italic">Título</label>
              <div className="relative">
                <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="text" 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  placeholder="Nome da peça"
                  className="w-full bg-slate-950/50 border border-slate-700 p-3 pl-10 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1 font-mono uppercase tracking-tighter italic">Preço (R$)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="number" 
                    step="0.01"
                    value={price}
                    onChange={e => setPrice(e.target.value)}
                    required
                    placeholder="29.90"
                    className="w-full bg-slate-950/50 border border-slate-700 p-3 pl-10 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1 font-mono uppercase tracking-tighter italic">Estado</label>
                <select 
                  value={condition}
                  onChange={e => setCondition(e.target.value as any)}
                  className="w-full bg-slate-950/50 border border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-white"
                >
                  <option value="new">Novo</option>
                  <option value="used">Usado</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1 font-mono uppercase tracking-tighter italic">Descrição</label>
              <textarea 
                rows={4}
                value={description}
                onChange={e => setDescription(e.target.value)}
                required
                placeholder="Detalhes sobre a peça, materiais..."
                className="w-full bg-slate-950/50 border border-slate-700 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-white resize-none text-sm"
              />
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 "
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
                {product ? 'Salvar Alterações' : 'Adicionar ao Estoque'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function AppearanceTab({ tenant }: { tenant: any }) {
  const [loading, setLoading] = useState(false);
  const [color, setColor] = useState(tenant?.primary_color || '#10b981');
  const [logo, setLogo] = useState(tenant?.logo_url || null);
  const [selectedTheme, setSelectedTheme] = useState(tenant?.theme_id || 'editorial');

  if (!tenant) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      const { error } = await (supabase.from('tenants') as any)
        .update({ 
          primary_color: color, 
          logo_url: logo,
          theme_id: selectedTheme 
        })
        .eq('id', tenant.id);

      if (error) throw error;
      alert("Aparência atualizada com sucesso!");
      window.location.reload(); // Quick way to refresh tenant state
    } catch (err: any) {
      if (err.code === 'PGRST204' || err.message?.includes('theme_id')) {
        alert("⚠️ ATENÇÃO: Migração Necessária!\n\nSeu banco de dados ainda não possui as colunas de Tema. Copie o SQL em 'Configurações' e rode no SQL Editor do Supabase.");
      } else {
        alert("Erro ao salvar alterações: " + (err.message || "Tente novamente"));
      }
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-4xl space-y-12"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-white">Identidade Visual</h3>
        <button 
          onClick={handleSave}
          disabled={loading}
          className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-600/20"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Salvar Alterações
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <section className="space-y-4">
            <label className="block text-sm font-medium text-slate-500 uppercase tracking-widest italic">Escolha o Tema Base</label>
            <div className="grid grid-cols-1 gap-4">
              {Object.values(themes).map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setSelectedTheme(theme.id)}
                  className={cn(
                    "flex items-start gap-4 p-4 rounded-2xl border-2 transition-all text-left group relative overflow-hidden",
                    selectedTheme === theme.id 
                      ? "bg-emerald-500/10 border-emerald-500" 
                      : "bg-slate-900/50 border-slate-800 hover:border-slate-700"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0",
                    selectedTheme === theme.id ? "bg-emerald-500 text-white" : "bg-slate-800 text-slate-500"
                  )}>
                    {selectedTheme === theme.id ? <Check className="w-6 h-6" /> : <div className="w-6 h-6 border-4 border-current rounded-full opacity-20" />}
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{theme.name}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{theme.description}</p>
                    <div className="flex gap-2 mt-3">
                      <div className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: theme.colors.background }} title="Fundo" />
                      <div className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: theme.colors.accent }} title="Destaque" />
                      <div className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: theme.colors.text }} title="Texto" />
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <label className="block text-sm font-medium text-slate-500 uppercase tracking-widest italic">Cor de Acento (Custom)</label>
            <div className="flex items-center gap-4 bg-slate-900/50 p-4 border border-slate-800 rounded-2xl">
              <input 
                type="color" 
                value={color} 
                onChange={e => setColor(e.target.value)}
                className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer overflow-hidden p-0"
              />
              <div>
                <span className="text-white font-mono uppercase block">{color}</span>
                <span className="text-[10px] text-slate-500 uppercase">Sobrescreve a cor principal do tema</span>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-8">
          <section className="space-y-4">
            <label className="block text-sm font-medium text-slate-500 uppercase tracking-widest italic">Logotipo da Marca</label>
            <div className="border-2 border-dashed border-slate-800 rounded-2xl p-12 text-center space-y-4 bg-slate-900/50">
              {logo ? (
                <div className="relative group/logo space-y-4">
                  <img src={logo} alt="Logo Preview" className="h-24 mx-auto object-contain" />
                  <CloudinaryUploadWidget
                    onUploadSuccess={(url: string) => setLogo(url)}
                    buttonText="Trocar Logo"
                    buttonClassName="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-xs uppercase tracking-widest"
                    folder="loja-roupas/logos"
                    maxFiles={1}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <ImageIcon className="w-12 h-12 text-slate-600 mx-auto" />
                  <CloudinaryUploadWidget
                    onUploadSuccess={(url: string) => setLogo(url)}
                    buttonText="Fazer Upload do Logo"
                    buttonClassName="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all text-xs uppercase tracking-widest inline-flex items-center gap-2"
                    folder="loja-roupas/logos"
                    maxFiles={1}
                  />
                  <p className="text-slate-500 text-xs uppercase font-black tracking-widest">
                    PNG, SVG ou JPG (Recomendado: fundo transparente)
                  </p>
                </div>
              )}
            </div>
          </section>
          
          <div className="bg-emerald-500/5 border border-emerald-500/10 p-6 rounded-2xl space-y-3">
            <h4 className="text-emerald-400 font-bold text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Dica Pro
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              O tema selecionado influencia as fontes, os cantos arredondados e as animações da sua vitrine. O tema <strong>Moda Contemporânea</strong> é ótimo para peças leves e casuais.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SettingsTab({ tenant }: { tenant: any }) {
  if (!tenant) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-2xl"
    >
      <h3 className="text-2xl font-bold text-white mb-8">Configurações de {tenant.name}</h3>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 space-y-6">
        <div className="space-y-4">
          <h4 className="text-emerald-400 font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Migração SQL Obrigatória
          </h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Para que os novos temas e a visibilidade pública funcionem, você precisa rodar este comando no 
            <a href="https://supabase.com/dashboard/project/rzfcvnvgudyxxtmiesps/sql/new" target="_blank" className="text-emerald-400 underline mx-1">SQL Editor</a>:
          </p>
          <div className="relative group">
            <pre className="bg-slate-950 p-4 rounded-xl text-xs text-emerald-500 font-mono overflow-x-auto border border-white/5">
{`ALTER TABLE tenants 
ADD COLUMN IF NOT EXISTS theme_id TEXT DEFAULT 'editorial', 
ADD COLUMN IF NOT EXISTS theme_settings JSONB DEFAULT '{}';

DROP POLICY IF EXISTS "Tenants são públicos para leitura" ON tenants;
CREATE POLICY "Tenants são públicos para leitura" ON tenants FOR SELECT USING (true);`}
            </pre>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(`ALTER TABLE tenants ADD COLUMN IF NOT EXISTS theme_id TEXT DEFAULT 'editorial', ADD COLUMN IF NOT EXISTS theme_settings JSONB DEFAULT '{}';\n\nDROP POLICY IF EXISTS "Tenants são públicos para leitura" ON tenants;\nCREATE POLICY "Tenants são públicos para leitura" ON tenants FOR SELECT USING (true);`);
                alert("SQL Copiado!");
              }}
              className="absolute top-2 right-2 p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-400 transition-all"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 text-slate-500 text-sm">
          <p>Em breve: gerenciamento de domínios, integração com Mercado Pago e notificações.</p>
        </div>
      </div>
    </motion.div>
  );
}

function BillingTab({ tenant, user }: { tenant: any, user: any }) {
  if (!tenant) return null;
  const [subscribing, setSubscribing] = useState(false);

  const status = tenant.subscription_status || 'trial';
  const expiry = tenant.subscription_expiry ? new Date(tenant.subscription_expiry).toLocaleDateString() : 'N/A';

  const handleSubscribe = async () => {
    if (subscribing) return;
    setSubscribing(true);
    try {
        const preference = await createSubscriptionPreference(tenant.id, user.email || 'customer@email.com');
        if (preference.init_point) {
            window.location.href = preference.init_point;
        } else {
            alert('Erro ao gerar link de pagamento');
        }
    } catch (error) {
        alert('Erro ao iniciar pagamento. Verifique o console.');
        console.error(error);
    } finally {
        setSubscribing(false);
    }
  };

  const plans = [
    {
      name: 'Plano Básico',
      description: 'Perfeito para quem está começando agora.',
      price: 'R$ 49,90/mês',
      features: ['Até 50 produtos', 'IA para descrições', 'Vitrine personalizada'],
      checkoutUrl: '#'
    },
    {
      name: 'Plano Pro',
      description: 'Para quem quer escalar as vendas.',
      price: 'R$ 79,90/mês',
      features: ['Produtos ilimitados', 'Suporte prioritário', 'Domínio personalizado', 'Taxas reduzidas'],
      recommended: true,
      checkoutUrl: '#'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-12"
    >
      <div className="flex flex-col md:flex-row justify-between items-start gap-8">
        <div className="flex-1 space-y-4">
          <h3 className="text-3xl font-bold text-white">Assinatura e Planos</h3>
          <div className="flex items-center gap-3">
            {status === 'trial' && (
              <span className="bg-cyan-500/10 text-cyan-400 px-3 py-1 rounded-full text-xs font-bold border border-cyan-500/20 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                PERÍODO DE TESTE
              </span>
            )}
            {status === 'active' && (
              <span className="bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/20 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                ATIVO
              </span>
            )}
            {status === 'expired' && (
              <span className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full text-xs font-bold border border-red-500/20 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                EXPIRADO
              </span>
            )}
          </div>
          <p className="text-slate-500 max-w-lg">
            Sua vitrine está atualmente no modo <strong>{status.toUpperCase()}</strong>. 
            {status === 'trial' && ' Aproveite todas as funcionalidades antes do vencimento.'}
          </p>
          <div className="text-sm text-slate-400 font-mono">
            Vencimento: <span className="text-white">{expiry}</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full md:w-80 space-y-4">
          <h4 className="font-bold text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-emerald-400" />
            Método de Pagamento
          </h4>
          <p className="text-sm text-slate-500">Nenhum cartão cadastrado ainda.</p>
          <button className="w-full py-3 border border-slate-700 hover:border-emerald-500/50 text-slate-400 hover:text-emerald-400 rounded-xl transition-all text-sm font-bold flex items-center justify-center gap-2">
            Adicionar Método
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.name}
            className={cn(
              "relative bg-slate-900/50 border rounded-3xl p-8 flex flex-col items-start transition-all",
              plan.recommended 
                ? "border-emerald-500 shadow-[0_0_50px_-12px_rgba(16,185,129,0.3)]" 
                : "border-slate-800"
            )}
          >
            {plan.recommended && (
              <div className="absolute -top-4 left-6 bg-emerald-500 text-slate-950 text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest">
                Recomendado
              </div>
            )}
            <h5 className="text-2xl font-bold text-white mb-2">{plan.name}</h5>
            <p className="text-slate-500 text-sm mb-6">{plan.description}</p>
            <div className="text-4xl font-black text-white mb-8">{plan.price}</div>
            
            <ul className="space-y-4 mb-10 w-full">
              {plan.features.map(feature => (
                <li key={feature} className="flex items-center gap-3 text-slate-300 text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  {feature}
                </li>
              ))}
            </ul>

            <button 
              onClick={() => plan.recommended ? handleSubscribe() : alert('Plano Básico indisponível no momento. Escolha o Pro.')}
              disabled={subscribing}
              className={cn(
                "w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-2",
                plan.recommended 
                  ? "bg-emerald-600 text-white hover:bg-emerald-500 shadow-xl" 
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              )}
            >
              {subscribing && plan.recommended ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
              {subscribing && plan.recommended ? 'Gerando Link...' : 'Assinar Agora'}
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function OrdersTab({ tenant }: { tenant: any }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    async function fetchOrders() {
      if (!tenant) return;
      
      const query = supabase
        .from('orders')
        .select('*')
        .eq('tenant_id', tenant.id)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query.eq('status', filter);
      }

      const { data } = await query;
      if (data) setOrders(data);
      setLoading(false);
    }
    fetchOrders();
  }, [tenant, filter]);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    const { error } = await (supabase
      .from('orders') as any)
      .update({ status: newStatus })
      .eq('id', orderId);

    if (!error) {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }
  };

  if (loading) return <div className="py-20 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-emerald-500" /></div>;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    paid: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    shipped: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    delivered: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h3 className="text-2xl font-bold text-white tracking-widest uppercase">Gerenciar Pedidos</h3>
        
        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {['all', 'pending', 'paid', 'shipped', 'delivered'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-lg text-xs font-bold transition-all uppercase tracking-widest",
                filter === f ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" : "text-slate-500 hover:text-slate-300"
              )}
            >
              {f === 'all' ? 'Todos' : f === 'pending' ? 'Pendente' : f === 'paid' ? 'Pago' : f === 'shipped' ? 'Enviado' : 'Entregue'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-slate-800/20 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-800/50">
            <tr>
              <th className="px-8 py-5">Cliente</th>
              <th className="px-8 py-5">Data</th>
              <th className="px-8 py-5">Total</th>
              <th className="px-8 py-5">Status</th>
              <th className="px-8 py-5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-8 py-20 text-center">
                  <div className="space-y-4">
                    <ScrollText className="w-12 h-12 text-slate-800 mx-auto" />
                    <p className="text-slate-500 italic font-mono text-sm tracking-tighter">Nenhum pedido encontrado nesta categoria.</p>
                  </div>
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="text-white font-bold tracking-tight">{order.customer_name}</div>
                    <div className="text-[10px] text-slate-500 font-mono italic">{order.customer_email}</div>
                  </td>
                  <td className="px-8 py-6 font-mono text-[10px] text-slate-400">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-6 text-white font-black text-sm">
                    R$ {Number(order.total_amount).toFixed(2)}
                  </td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[9px] font-black uppercase border tracking-widest",
                      statusColors[order.status] || 'bg-slate-800 text-slate-400'
                    )}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="bg-slate-950 border border-slate-700 text-[10px] font-bold uppercase tracking-widest rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-emerald-500 outline-none text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      <option value="pending">Pendente</option>
                      <option value="paid">Pago</option>
                      <option value="shipped">Enviado</option>
                      <option value="delivered">Entregue</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
