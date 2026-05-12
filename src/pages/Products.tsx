import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Package, Eye, EyeOff, X, Minus, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCommerce } from '../hooks/useCommerce';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { PriceInput } from '../components/common/PriceInput';
import { ImageUpload } from '../components/common/ImageUpload';
import { Product, ProductCategory } from '../types';

// ─── Tipos auxiliares ────────────────────────────────────────────────────────
interface IngredientItem {
  id: string;
  name: string;
  price_adjustment: number;
  is_available: boolean;
  sort_order: number;
  default_quantity: number;
  allow_multiple: boolean;
  max_quantity: number;
  commerce_id: string;
}

// Ingrediente vinculado ao produto
interface ProductIngredient {
  id?: string;
  ingredient_item_id: string;
  ingredient_name: string;
  quantity: number;
  price_adjustment: number;
}

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [ingredientItems, setIngredientItems] = useState<IngredientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showIngredientSelector, setShowIngredientSelector] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '0',
    category_id: '',
    image_url: '',
    is_available: true,
    has_ingredients: false,
  });

  // Ingredientes vinculados ao produto
  const [productIngredients, setProductIngredients] = useState<ProductIngredient[]>([]);
  
  // Seleção de ingrediente existente
  const [selectedIngredientId, setSelectedIngredientId] = useState('');
  const [selectedIngredientQty, setSelectedIngredientQty] = useState(1);

  // Criação rápida de novo ingrediente
  const [newIngredientName, setNewIngredientName] = useState('');
  const [newIngredientPriceAdjustment, setNewIngredientPriceAdjustment] = useState('0');
  const [newIngredientQty, setNewIngredientQty] = useState(1);
  const [showNewIngredientForm, setShowNewIngredientForm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [togglingAvailability, setTogglingAvailability] = useState<string | null>(null);

  const { commerce } = useCommerce();

  // ─── Fetch ────────────────────────────────────────────────────────────────

  const fetchProducts = async () => {
    if (!commerce) return;
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:product_categories(id, name),
          product_ingredients(
            id,
            quantity,
            ingredient_item:ingredient_items(id, name, price_adjustment)
          )
        `)
        .eq('commerce_id', commerce.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('product_categories')
        .select('*')
        .eq('is_active', true)
        .order('name');
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchIngredientItems = async () => {
    if (!commerce) return;
    try {
      const { data, error } = await supabase
        .from('ingredient_items')
        .select('*')
        .eq('commerce_id', commerce.id)
        .eq('is_available', true)
        .order('name');
      if (error) throw error;
      setIngredientItems(data || []);
    } catch (error) {
      console.error('Error fetching ingredient items:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
    if (commerce) {
      fetchProducts();
      fetchIngredientItems();
    }
  }, [commerce]);

  // ─── Criar novo ingrediente rapidamente ───────────────────────────────────

  const createIngredient = async () => {
    if (!commerce || !newIngredientName.trim()) return;

    try {
      const { data, error } = await supabase
        .from('ingredient_items')
        .insert([{
          name: newIngredientName.trim(),
          price_adjustment: parseFloat(newIngredientPriceAdjustment) || 0,
          commerce_id: commerce.id,
          is_available: true,
          default_quantity: 1,
          allow_multiple: true,
          max_quantity: 10,
          sort_order: 0,
        }])
        .select()
        .single();

      if (error) throw error;

      // Adiciona o novo ingrediente à lista local
      setIngredientItems([...ingredientItems, data]);
      
      // Adiciona automaticamente ao produto
      addIngredientItem(data.id, data.name, data.price_adjustment, newIngredientQty);
      
      // Limpa o formulário
      setNewIngredientName('');
      setNewIngredientPriceAdjustment('0');
      setNewIngredientQty(1);
      setShowNewIngredientForm(false);
    } catch (error) {
      console.error('Error creating ingredient:', error);
      alert('Erro ao criar ingrediente');
    }
  };

  // ─── Submit ───────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commerce) return;

    try {
      setSaving(true);
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category_id: formData.category_id || null,
        image_url: formData.image_url || null,
        is_available: formData.is_available,
        commerce_id: commerce.id,
        has_ingredients: productIngredients.length > 0,
      };

      let productId: string | undefined;

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        if (error) throw error;
        productId = editingProduct.id;
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert([productData])
          .select();
        if (error) throw error;
        productId = data?.[0]?.id;
      }

      // Salva ingredientes vinculados
      if (productId) {
        // Remove todos os ingredientes existentes
        await supabase
          .from('product_ingredients')
          .delete()
          .eq('product_id', productId);

        // Insere os novos ingredientes
        if (productIngredients.length > 0) {
          const rows = productIngredients.map((pi, idx) => ({
            product_id: productId,
            ingredient_item_id: pi.ingredient_item_id,
            quantity: pi.quantity,
            sort_order: idx,
          }));
          const { error: ingError } = await supabase
            .from('product_ingredients')
            .insert(rows);
          if (ingError) throw ingError;
        }
      }

      await fetchProducts();
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Erro ao salvar produto');
    } finally {
      setSaving(false);
    }
  };

  // ─── Disponibilidade / Delete ─────────────────────────────────────────────

  const toggleAvailability = async (productId: string, currentStatus: boolean) => {
    try {
      setTogglingAvailability(productId);
      const { error } = await supabase
        .from('products')
        .update({ is_available: !currentStatus })
        .eq('id', productId);
      if (error) throw error;
      await fetchProducts();
    } catch (error) {
      console.error('Error toggling availability:', error);
      alert('Erro ao alterar disponibilidade');
    } finally {
      setTogglingAvailability(null);
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);
      if (error) throw error;
      await fetchProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Erro ao excluir produto');
    }
  };

  // ─── Modal helpers ────────────────────────────────────────────────────────

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '0',
      category_id: '',
      image_url: '',
      is_available: true,
      has_ingredients: false,
    });
    setProductIngredients([]);
    setSelectedIngredientId('');
    setSelectedIngredientQty(1);
    setNewIngredientName('');
    setNewIngredientPriceAdjustment('0');
    setNewIngredientQty(1);
    setShowNewIngredientForm(false);
    setShowIngredientSelector(false);
  };

  const openEditModal = async (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category_id: product.category_id || '',
      image_url: product.image_url || '',
      is_available: product.is_available,
      has_ingredients: product.has_ingredients || false,
    });

    // Carrega ingredientes vinculados existentes
    const { data: piData } = await supabase
      .from('product_ingredients')
      .select('id, quantity, ingredient_item_id, ingredient_item:ingredient_items(id, name, price_adjustment)')
      .eq('product_id', product.id)
      .order('sort_order');

    if (piData) {
      setProductIngredients(
        piData.map((pi: any) => ({
          id: pi.id,
          ingredient_item_id: pi.ingredient_item_id,
          ingredient_name: pi.ingredient_item?.name || '',
          quantity: pi.quantity || 1,
          price_adjustment: pi.ingredient_item?.price_adjustment || 0,
        }))
      );
    } else {
      setProductIngredients([]);
    }

    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    resetForm();
    setShowModal(true);
  };

  const handleImageUpload = (url: string) => {
    setFormData({ ...formData, image_url: url });
  };

  // ─── Gerenciamento de Ingredientes ────────────────────────────────────────

  const addIngredientItem = (id: string, name: string, priceAdjustment: number, qty: number) => {
    if (productIngredients.find(pi => pi.ingredient_item_id === id)) {
      alert('Este ingrediente já foi adicionado ao produto');
      return;
    }

    setProductIngredients([
      ...productIngredients,
      {
        ingredient_item_id: id,
        ingredient_name: name,
        quantity: qty,
        price_adjustment: priceAdjustment,
      },
    ]);
    setSelectedIngredientId('');
    setSelectedIngredientQty(1);
    setFormData({ ...formData, has_ingredients: true });
  };

  const handleAddExistingIngredient = () => {
    if (!selectedIngredientId) return;
    
    const item = ingredientItems.find(i => i.id === selectedIngredientId);
    if (!item) return;

    addIngredientItem(item.id, item.name, item.price_adjustment, selectedIngredientQty);
  };

  const updateIngredientQty = (ingredient_item_id: string, delta: number) => {
    setProductIngredients((prev) =>
      prev.map((item) =>
        item.ingredient_item_id === ingredient_item_id
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeIngredient = (ingredient_item_id: string) => {
    setProductIngredients((prev) => 
      prev.filter((item) => item.ingredient_item_id !== ingredient_item_id)
    );
    if (productIngredients.length === 1) {
      setFormData({ ...formData, has_ingredients: false });
    }
  };

  // ─── Filtro ───────────────────────────────────────────────────────────────

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' ||
      product.category_id === categoryFilter ||
      (categoryFilter === 'uncategorized' && !product.category_id);
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-600">Gerencie o catálogo do seu comércio</p>
        </div>
        <Button icon={Plus} onClick={openCreateModal}>
          Novo Produto
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white min-w-[150px]"
            >
              <option value="all">Todas Categorias</option>
              <option value="uncategorized">Sem Categoria</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map((product) => {
          const productIngredientList: any[] = (product as any).product_ingredients || [];

          return (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-shadow hover:shadow-md"
            >
              <div className="bg-gray-100">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-28 object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-28 bg-gray-100">
                    <Package className="h-10 w-10 text-gray-400" />
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-1">
                  <h3 className="font-medium text-gray-900 truncate flex-1">
                    {product.name}
                  </h3>
                  <div className="ml-2">
                    {product.is_available ? (
                      <Eye className="h-4 w-4 text-green-500" title="Disponível" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-red-500" title="Indisponível" />
                    )}
                  </div>
                </div>

                {product.category && (
                  <span className="inline-block px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded-full mb-2">
                    {product.category.name}
                  </span>
                )}

                <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                  {product.description || 'Sem descrição'}
                </p>

                {productIngredientList.length > 0 && (
                  <div className="mb-3 bg-gray-50 rounded-md p-2">
                    <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                      Ingredientes
                    </p>
                    <ul className="space-y-0.5">
                      {productIngredientList.map((pi: any) => (
                        <li key={pi.id} className="flex items-center justify-between text-xs text-gray-700">
                          <span>{pi.ingredient_item?.name || '—'}</span>
                          <span className="font-semibold text-gray-900 bg-gray-200 rounded px-1.5 py-0.5">
                            {pi.quantity}x
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center mb-3">
                  <span className="text-lg font-bold text-gray-900">
                    R$ {product.price.toFixed(2).replace('.', ',')}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={Edit}
                      onClick={() => openEditModal(product)}
                      className="flex-1"
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      icon={Trash2}
                      onClick={() => deleteProduct(product.id)}
                      className="flex-1"
                    >
                      Excluir
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    variant={product.is_available ? 'secondary' : 'success'}
                    icon={product.is_available ? EyeOff : Eye}
                    loading={togglingAvailability === product.id}
                    onClick={() => toggleAvailability(product.id, product.is_available)}
                    className="w-full"
                  >
                    {product.is_available ? 'Desativar' : 'Ativar'}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum produto encontrado
            </h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || categoryFilter !== 'all'
                ? 'Tente ajustar os filtros de busca.'
                : 'Comece criando seu primeiro produto.'}
            </p>
            {!searchTerm && categoryFilter === 'all' && (
              <Button icon={Plus} onClick={openCreateModal}>
                Criar Produto
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Modal de Produto */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200 sticky top-0 bg-white z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  {editingProduct ? 'Editar Produto' : 'Novo Produto'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
              {/* Nome */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Produto *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: X-Burguer, Pizza Margherita"
                />
              </div>

              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Descrição do produto"
                />
              </div>

              {/* Preço + Categoria */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço Base (R$) *
                  </label>
                  <PriceInput
                    value={formData.price}
                    onChange={(value) => setFormData({ ...formData, price: value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria
                  </label>
                  <select
                    value={formData.category_id}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                    className="block w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecione uma categoria</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Imagem */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagem do Produto
                </label>
                <ImageUpload
                  onUploadComplete={handleImageUpload}
                  currentImageUrl={formData.image_url}
                  aspectRatio="square"
                />
              </div>

              {/* Disponível */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_available"
                  checked={formData.is_available}
                  onChange={(e) =>
                    setFormData({ ...formData, is_available: e.target.checked })
                  }
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="is_available" className="ml-2 text-sm text-gray-700">
                  Produto disponível para venda
                </label>
              </div>

              {/* Seção de Ingredientes */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">
                  Ingredientes do Produto
                </h4>

                {/* Lista de ingredientes adicionados */}
                {productIngredients.length > 0 && (
                  <div className="mb-3 space-y-2">
                    {productIngredients.map((item) => (
                      <div
                        key={item.ingredient_item_id}
                        className="flex items-center justify-between bg-green-50 border border-green-100 rounded-lg px-3 py-2"
                      >
                        <div className="flex-1">
                          <span className="text-sm text-gray-800 font-medium">
                            {item.ingredient_name}
                          </span>
                          {item.price_adjustment > 0 && (
                            <span className="ml-2 text-xs text-green-600">
                              +R$ {item.price_adjustment.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateIngredientQty(item.ingredient_item_id, -1)}
                            className="w-6 h-6 flex items-center justify-center rounded-full bg-white border border-gray-300 hover:bg-gray-100"
                          >
                            <Minus className="h-3 w-3 text-gray-600" />
                          </button>
                          <span className="text-sm font-bold text-gray-900 w-6 text-center">
                            {item.quantity}x
                          </span>
                          <button
                            type="button"
                            onClick={() => updateIngredientQty(item.ingredient_item_id, 1)}
                            className="w-6 h-6 flex items-center justify-center rounded-full bg-white border border-gray-300 hover:bg-gray-100"
                          >
                            <Plus className="h-3 w-3 text-gray-600" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeIngredient(item.ingredient_item_id)}
                            className="ml-1 text-red-400 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Selecionar ingrediente existente */}
                <div className="mb-3">
                  <button
                    type="button"
                    onClick={() => setShowIngredientSelector(!showIngredientSelector)}
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1 mb-2"
                  >
                    {showIngredientSelector ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                    {showIngredientSelector ? 'Ocultar' : 'Adicionar ingrediente existente'}
                  </button>

                  {showIngredientSelector && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="flex gap-2">
                        <select
                          value={selectedIngredientId}
                          onChange={(e) => setSelectedIngredientId(e.target.value)}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Selecione um ingrediente</option>
                          {ingredientItems
                            .filter(item => !productIngredients.find(pi => pi.ingredient_item_id === item.id))
                            .map((item) => (
                              <option key={item.id} value={item.id}>
                                {item.name} {item.price_adjustment > 0 ? `(+R$ ${item.price_adjustment.toFixed(2)})` : ''}
                              </option>
                            ))}
                        </select>
                        <div className="flex items-center gap-1 bg-white border border-gray-300 rounded-lg px-2">
                          <button
                            type="button"
                            onClick={() => setSelectedIngredientQty((q) => Math.max(1, q - 1))}
                            className="text-gray-500 hover:text-gray-800"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-sm font-semibold w-5 text-center">
                            {selectedIngredientQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedIngredientQty((q) => q + 1)}
                            className="text-gray-500 hover:text-gray-800"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddExistingIngredient}
                          disabled={!selectedIngredientId}
                          className="bg-blue-600 text-white rounded-lg px-3 py-2 text-sm hover:bg-blue-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Adicionar
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Criar novo ingrediente */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <button
                    type="button"
                    onClick={() => setShowNewIngredientForm(!showNewIngredientForm)}
                    className="text-sm text-green-600 hover:text-green-800 flex items-center gap-1 mb-2"
                  >
                    <Plus className="h-4 w-4" />
                    {showNewIngredientForm ? 'Cancelar' : 'Criar novo ingrediente'}
                  </button>

                  {showNewIngredientForm && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={newIngredientName}
                        onChange={(e) => setNewIngredientName(e.target.value)}
                        placeholder="Nome do ingrediente (ex: Bacon, Cheddar...)"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Ajuste de preço (R$)</label>
                          <PriceInput
                            value={newIngredientPriceAdjustment}
                            onChange={setNewIngredientPriceAdjustment}
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Quantidade</label>
                          <div className="flex items-center gap-1 bg-white border border-gray-300 rounded-lg px-2 h-[42px]">
                            <button
                              type="button"
                              onClick={() => setNewIngredientQty((q) => Math.max(1, q - 1))}
                              className="text-gray-500 hover:text-gray-800"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-sm font-semibold w-5 text-center">
                              {newIngredientQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setNewIngredientQty((q) => q + 1)}
                              className="text-gray-500 hover:text-gray-800"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={createIngredient}
                            disabled={!newIngredientName.trim()}
                            className="bg-green-600 text-white rounded-lg px-3 py-2 text-sm hover:bg-green-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed h-[42px]"
                          >
                            Criar e Adicionar
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" loading={saving}>
                  {editingProduct ? 'Atualizar' : 'Criar'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}