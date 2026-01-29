import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Store, Package, ArrowRight, ArrowLeft, Check, Loader2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';
import { themes } from '../config/themes';
import { CloudinaryUploadWidget } from '../components/CloudinaryUploadWidget';

type Step = 1 | 2 | 3;

interface OnboardingData {
  // Step 1: Informações da Loja
  storeName: string;
  storeSlug: string;
  whatsapp: string;
  
  // Step 2: Identidade Visual
  primaryColor: string;
  logoUrl: string;
  themeId: string;
  
  // Step 3: Primeiro Produto (opcional)
  productTitle: string;
  productPrice: string;
  productImage: string;
  productDescription: string;
  productCondition: 'new' | 'used';
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slugError, setSlugError] = useState('');
  
  const [data, setData] = useState<OnboardingData>({
    storeName: '',
    storeSlug: '',
    whatsapp: '',
    primaryColor: '#10b981',
    logoUrl: '',
    themeId: 'editorial',
    productTitle: '',
    productPrice: '',
    productImage: '',
    productDescription: '',
    productCondition: 'new',
  });

  const updateData = (field: keyof OnboardingData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    
    // Auto-generate slug from store name
    if (field === 'storeName') {
      const slug = value.toLowerCase()
        .replace(/ /g, '-')
        .replace(/[^a-z0-9-]/g, '');
      setData(prev => ({ ...prev, storeSlug: slug }));
    }
  };

  const validateSlug = async (slug: string): Promise<boolean> => {
    if (!slug || slug.length < 3) {
      setSlugError('O slug deve ter no mínimo 3 caracteres');
      return false;
    }

    const { data: existing } = await supabase
      .from('tenants')
      .select('slug')
      .eq('slug', slug)
      .single();

    if (existing) {
      setSlugError('Este slug já está em uso. Escolha outro.');
      return false;
    }

    setSlugError('');
    return true;
  };

  const handleNext = async () => {
    if (currentStep === 1) {
      const isValid = await validateSlug(data.storeSlug);
      if (!isValid) return;
    }
    
    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as Step);
    } else {
      await handleFinish();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as Step);
    }
  };

  const handleSkipProduct = async () => {
    await handleFinish();
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      // Criar tenant
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.user) {
        throw new Error('Usuário não autenticado');
      }

      const { data: tenant, error: tenantError } = await (supabase
        .from('tenants') as any)
        .insert({
          owner_id: session.session.user.id,
          slug: data.storeSlug,
          name: data.storeName,
          logo_url: data.logoUrl || null,
          primary_color: data.primaryColor,
          theme_id: data.themeId,
          subscription_status: 'trial',
        })
        .select()
        .single();

      if (tenantError) throw tenantError;

      // Criar primeiro produto (se fornecido)
      if (data.productTitle && data.productPrice && tenant) {
        await (supabase.from('products') as any).insert({
          tenant_id: (tenant as any).id,
          title: data.productTitle,
          description: data.productDescription || 'Produto de demonstração',
          price: parseFloat(data.productPrice),
          condition: data.productCondition,
          image_urls: data.productImage ? [data.productImage] : [],
        });
      }

      // Redirecionar para dashboard
      navigate(`/dashboard`);
      window.location.reload();
    } catch (err: any) {
      alert('Erro ao criar loja: ' + (err.message || 'Tente novamente'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceed = () => {
    if (currentStep === 1) {
      return data.storeName && data.storeSlug && data.whatsapp && !slugError;
    }
    if (currentStep === 2) {
      return data.primaryColor && data.themeId;
    }
    return true; // Step 3 é opcional
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      {/* Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-slate-800 z-50">
        <motion.div
          className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400"
          initial={{ width: '33%' }}
          animate={{ width: `${(currentStep / 3) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-emerald-400 text-xs font-black uppercase tracking-widest">Criar Minha Loja</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">
            {currentStep === 1 && 'Informações Básicas'}
            {currentStep === 2 && 'Identidade Visual'}
            {currentStep === 3 && 'Primeiro Produto'}
          </h1>
          <p className="text-slate-400">
            {currentStep === 1 && 'Como você quer que sua loja seja conhecida?'}
            {currentStep === 2 && 'Escolha as cores e tema da sua vitrine'}
            {currentStep === 3 && 'Adicione seu primeiro produto (ou pule esta etapa)'}
          </p>
        </div>

        {/* Form Card */}
        <motion.div
          className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 md:p-12 shadow-2xl"
          layout
        >
          <AnimatePresence mode="wait">
            {currentStep === 1 && <Step1 data={data} updateData={updateData} slugError={slugError} key="step1" />}
            {currentStep === 2 && <Step2 data={data} updateData={updateData} key="step2" />}
            {currentStep === 3 && <Step3 data={data} updateData={updateData} key="step3" />}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-slate-800">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className="flex items-center gap-2 px-6 py-3 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-bold text-sm uppercase tracking-wider">Voltar</span>
            </button>

            <div className="flex items-center gap-2">
              {currentStep === 3 && (
                <button
                  onClick={handleSkipProduct}
                  disabled={isSubmitting}
                  className="px-6 py-3 text-slate-400 hover:text-white transition-all font-bold text-sm uppercase tracking-wider"
                >
                  Pular
                </button>
              )}
              <button
                onClick={handleNext}
                disabled={!canProceed() || isSubmitting}
                className="flex items-center gap-2 px- 8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-600/20"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : currentStep === 3 ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-wider">Finalizar</span>
                  </>
                ) : (
                  <>
                    <span className="text-sm uppercase tracking-wider">Continuar</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-3 mt-8">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={cn(
                "h-2 rounded-full transition-all",
                step === currentStep ? "w-12 bg-emerald-500" : "w-2 bg-slate-700"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Step Components
function Step1({ data, updateData, slugError }: { data: OnboardingData; updateData: any; slugError: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div>
        <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Nome da Loja</label>
        <input
          type="text"
          value={data.storeName}
          onChange={(e) => updateData('storeName', e.target.value)}
          placeholder="Ex: Boutique Moda & Estilo"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">
          URL da Loja <span className="text-emerald-400">(Único)</span>
        </label>
        <div className="flex items-center gap-3">
          <span className="text-slate-500 text-sm">seudominio.com/</span>
          <input
            type="text"
            value={data.storeSlug}
            onChange={(e) => updateData('storeSlug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            placeholder="minha-loja"
            className={cn(
              "flex-1 bg-slate-950 border rounded-xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none transition-all",
              slugError ? "border-red-500" : "border-slate-800 focus:border-emerald-500"
            )}
          />
        </div>
        {slugError && <p className="text-red-400 text-xs mt-2">{slugError}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">WhatsApp</label>
        <input
          type="tel"
          value={data.whatsapp}
          onChange={(e) => updateData('whatsapp', e.target.value)}
          placeholder="(11) 99999-9999"
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-6 py-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-all"
        />
        <p className="text-xs text-slate-500 mt-2">seus clientes entrarão em contato por aqui</p>
      </div>
    </motion.div>
  );
}

function Step2({ data, updateData }: { data: OnboardingData; updateData: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      {/* Theme Selection */}
      <div>
        <label className="block text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest">Escolha o Tema</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.values(themes).map((theme) => (
            <button
              key={theme.id}
              onClick={() => updateData('themeId', theme.id)}
              className={cn(
                "p-4 rounded-xl border-2 transition-all text-left",
                data.themeId === theme.id
                  ? "bg-emerald-500/10 border-emerald-500"
                  : "bg-slate-950 border-slate-800 hover:border-slate-700"
              )}
            >
              <h4 className="text-white font-bold mb-1">{theme.name}</h4>
              <p className="text-xs text-slate-500">{theme.description}</p>
              <div className="flex gap-2 mt-3">
                <div className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: theme.colors.background }} />
                <div className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: theme.colors.accent }} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Color Picker */}
      <div>
        <label className="block text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest">Cor de Destaque</label>
        <div className="flex items-center gap-4 bg-slate-950 p-4 border border-slate-800 rounded-xl">
          <input
            type="color"
            value={data.primaryColor}
            onChange={(e) => updateData('primaryColor', e.target.value)}
            className="w-16 h-16 rounded-lg cursor-pointer"
          />
          <div>
            <span className="text-white font-mono uppercase block text-lg">{data.primaryColor}</span>
            <span className="text-xs text-slate-500">Usada em botões e destaques</span>
          </div>
        </div>
      </div>

      {/* Logo Upload */}
      <div>
        <label className="block text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest">Logo (Opcional)</label>
        <div className="border-2 border-dashed border-slate-800 rounded-xl p-8 text-center">
          {data.logoUrl ? (
            <div className="space-y-4">
              <img src={data.logoUrl} alt="Logo" className="h-20 mx-auto object-contain" />
              <CloudinaryUploadWidget
                onUploadSuccess={(url: string) => updateData('logoUrl', url)}
                buttonText="Trocar Logo"
                buttonClassName="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all text-xs uppercase tracking-widest"
                folder="loja-roupas/logos"
                maxFiles={1}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <Store className="w-12 h-12 text-slate-600 mx-auto" />
              <CloudinaryUploadWidget
                onUploadSuccess={(url: string) => updateData('logoUrl', url)}
                buttonText="Fazer Upload do Logo"
                buttonClassName="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all text-xs uppercase tracking-widest"
                folder="loja-roupas/logos"
                maxFiles={1}
              />
              <p className="text-xs text-slate-500">PNG com fundo transparente (recomendado)</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function Step3({ data, updateData }: { data: OnboardingData; updateData: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Image */}
        <div>
          <label className="block text-sm font-bold text-slate-400 mb-4 uppercase tracking-widest">Imagem</label>
          <div className="aspect-square border-2 border-dashed border-slate-800 rounded-xl bg-slate-950 flex items-center justify-center overflow-hidden">
            {data.productImage ? (
              <div className="relative w-full h-full group">
                <img src={data.productImage} alt="Produto" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <CloudinaryUploadWidget
                    onUploadSuccess={(url: string) => updateData('productImage', url)}
                    buttonText="Trocar"
                    buttonClassName="px-4 py-2 bg-white/20 hover:bg-white/30 text-white font-bold rounded-lg transition-all text-xs"
                    folder="loja-roupas/products"
                    maxFiles={1}
                  />
                </div>
              </div>
            ) : (
              <div className="text-center p-8">
                <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <CloudinaryUploadWidget
                  onUploadSuccess={(url: string) => updateData('productImage', url)}
                  buttonText="Upload"
                  buttonClassName="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all text-xs uppercase"
                  folder="loja-roupas/products"
                  maxFiles={1}
                />
              </div>
            )}
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Título</label>
            <input
              type="text"
              value={data.productTitle}
              onChange={(e) => updateData('productTitle', e.target.value)}
              placeholder="Ex: Calça Jeans Vintage"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Preço</label>
            <input
              type="number"
              value={data.productPrice}
              onChange={(e) => updateData('productPrice', e.target.value)}
              placeholder="99.90"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Condição</label>
            <div className="flex gap-3">
              {(['new', 'used'] as const).map((condition) => (
                <button
                  key={condition}
                  onClick={() => updateData('productCondition', condition)}
                  className={cn(
                    "flex-1 py-3 rounded-xl border-2 uppercase text-xs font-bold transition-all",
                    data.productCondition === condition
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-400"
                      : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                  )}
                >
                  {condition === 'new' ? 'Novo' : 'Usado'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Descrição</label>
            <textarea
              value={data.productDescription}
              onChange={(e) => updateData('productDescription', e.target.value)}
              placeholder="Descreva o produto..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-all resize-none"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
