# ☁️ Guia de Configuração do Cloudinary

Este guia irá te ajudar a configurar o Cloudinary para upload de imagens em **menos de 5 minutos**.

---

## 📝 Passo 1: Criar Conta no Cloudinary

1. Acesse [https://cloudinary.com/users/register_free](https://cloudinary.com/users/register_free)
2. Crie uma conta gratuit a
3. Após o login, você será redirecionado para o **Dashboard**

---

## 🔑 Passo 2: Pegar as Credenciais

No dashboard do Cloudinary, você verá:

- **Cloud Name** (ex: `dlxyz1234`)
- **API Key** (ex: `123456789012345`)
- **API Secret** (não precisamos por enquanto)

**Copie o `Cloud Name`**, pois precisaremos dele.

---

## ⚙️ Passo 3: Criar Upload Preset

Um "Upload Preset" é uma configuração que define permissões de upload.

1. No menu lateral, clique em **Settings** (⚙️)
2. Vá até a aba **Upload**
3. Role até **Upload presets**
4. Clique em **Add upload preset**
5. Configure:
   - **Upload preset name**: `loja-roupas-unsigned` (ou qualquer nome)
   - **Signing Mode**: **Unsigned** (importante!)
   - **Folder**: `loja-roupas` (opcional)
   - **Allowed formats**: `jpg, jpeg, png, webp, gif`
   - **Overwrite**: `False`
6. Clique em **Save**
7. **Copie o nome do preset** que você criou

---

## 📄 Passo 4: Adicionar no `.env`

Abra o arquivo `.env` na raiz do projeto e atualize:

```bash
# Cloudinary (Image Hosting)
VITE_CLOUDINARY_CLOUD_NAME=SEU_CLOUD_NAME_AQUI
VITE_CLOUDINARY_UPLOAD_PRESET=loja-roupas-unsigned
```

**Substitua:**

- `SEU_CLOUD_NAME_AQUI` pelo seu Cloud Name
- `loja-roupas-unsigned` pelo nome do preset que você criou

---

## 🚀 Passo 5: Reiniciar o Servidor

No terminal, **pare** o servidor (`Ctrl + C`) e rode novamente:

```bash
npm run dev
```

---

## ✅ Testar

1. Acesse o **Dashboard** do seu SaaS
2. Vá em **Produtos** → **Novo Produto**
3. Clique em **"Upload de Imagem"**
4. O widget do Cloudinary deve abrir!
5. Faça upload de uma imagem
6. Se funcionar, a imagem aparecerá no preview

---

## 🎉 Pronto!

Agora todas as imagens serão salvas no Cloudinary com URLs públicas, eliminando o problema de Base64 pesado.

**Plano Gratuito:**

- ✅ 25 GB de storage
- ✅ 25 GB de bandwidth/mês
- ✅ Suficiente para ~100 lojas

---

## 🐛 Troubleshooting

**Erro: "Cloudinary credentials not configured"**

- Certifique-se de que as variáveis começam com `VITE_`
- Reinicie o servidor após editar o `.env`

**Widget não abre**

- Verifique se o `Signing Mode` do preset é **Unsigned**
- Limpe o cache do navegador (`Ctrl + Shift + R`)

**Imagens não aparecem**

- Verifique se a URL retornada começa com `https://res.cloudinary.com`
- Inspecione o console do navegador (F12) para ver erros
