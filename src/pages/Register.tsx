import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Store,
  Phone,
  FileText,
  Building2,
  CheckCircle,
  AlertCircle,
  Loader,
  MapPin,
  Tags,
} from 'lucide-react';

import { PublicHeader } from '../components/layout/PublicHeader';

export function Register() {
  const [formData, setFormData] = useState({
    owner_name: '',
    phone: '',
    cnpj: '',
    business_name: '',
    city: '',
    category: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError('');
  };

  const formatPhone = (value: string) => {
    const cleaned = value.replace(/\D/g, '');

    if (cleaned.length <= 2) return cleaned;

    if (cleaned.length <= 7) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    }

    return `(${cleaned.slice(0, 2)}) ${cleaned.slice(
      2,
      7
    )}-${cleaned.slice(7, 11)}`;
  };

  const formatCNPJ = (value: string) => {
    const cleaned = value.replace(/\D/g, '');

    if (cleaned.length <= 2) return cleaned;

    if (cleaned.length <= 5) {
      return `${cleaned.slice(0, 2)}.${cleaned.slice(2)}`;
    }

    if (cleaned.length <= 8) {
      return `${cleaned.slice(0, 2)}.${cleaned.slice(
        2,
        5
      )}.${cleaned.slice(5)}`;
    }

    if (cleaned.length <= 12) {
      return `${cleaned.slice(0, 2)}.${cleaned.slice(
        2,
        5
      )}.${cleaned.slice(5, 8)}/${cleaned.slice(8)}`;
    }

    return `${cleaned.slice(0, 2)}.${cleaned.slice(
      2,
      5
    )}.${cleaned.slice(5, 8)}/${cleaned.slice(
      8,
      12
    )}-${cleaned.slice(12, 14)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Variáveis de ambiente não configuradas');
      }

      const apiUrl = `${supabaseUrl}/functions/v1/submit_partner_request`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${supabaseKey}`,
          'X-Client-Info': 'supabase-js/2.57.4',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erro ao enviar formulário');
        setLoading(false);
        return;
      }

      setSuccess(true);

      setFormData({
        owner_name: '',
        phone: '',
        cnpj: '',
        business_name: '',
        city: '',
        category: '',
      });
    } catch (err) {
      console.error(err);
      setError('Erro ao conectar com o servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {success ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 text-center mb-4">
                Solicitação Enviada com Sucesso!
              </h1>

              <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
                <p className="text-green-700 font-semibold mb-4">
                  O que acontece agora:
                </p>

                <ul className="space-y-3 text-green-700">
                  <li className="flex items-start gap-3">
                    <span className="text-xl font-bold flex-shrink-0">✓</span>
                    <span>Nossa equipe analisará sua solicitação</span>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="text-xl font-bold flex-shrink-0">✓</span>
                    <span>Entraremos em contato em até 48 horas</span>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="text-xl font-bold flex-shrink-0">✓</span>
                    <span>
                      Apresentaremos a plataforma e os planos disponíveis
                    </span>
                  </li>

                  <li className="flex items-start gap-3">
                    <span className="text-xl font-bold flex-shrink-0">✓</span>
                    <span>Faremos toda a ativação e suporte inicial</span>
                  </li>
                </ul>
              </div>

              <div className="border-t border-gray-100 pt-8">
                <p className="text-gray-600 text-center mb-6">
                  Enquanto isso, conheça mais sobre nossa plataforma:
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/"
                    className="inline-flex items-center justify-center px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-xl transition-colors"
                  >
                    Voltar ao Início
                  </Link>

                  <Link
                    to="/planos"
                    className="inline-flex items-center justify-center px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold rounded-xl transition-colors"
                  >
                    Ver Planos
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="text-center mb-12">
                <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-600 text-xs font-semibold px-4 py-2 rounded-full mb-6">
                  <Building2 className="h-3.5 w-3.5" />
                  Parceria com BoraRangar
                </div>

                <h1 className="text-4xl font-bold text-gray-900 mb-4">
                  Transforme seu Comércio
                </h1>

                <p className="text-xl text-gray-600 max-w-lg mx-auto">
                  Preencha o formulário abaixo e nossa equipe entrará em
                  contato para apresentar como o BoraRangar pode impulsionar
                  seu negócio.
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {error && (
                    <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                      <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  )}

                  {/* Nome */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Nome do Responsável *
                    </label>

                    <input
                      type="text"
                      name="owner_name"
                      value={formData.owner_name}
                      onChange={handleChange}
                      required
                      placeholder="João Silva"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    />

                    <p className="text-xs text-gray-500 mt-1">
                      Nome completo do responsável pelo estabelecimento
                    </p>
                  </div>

                  {/* Telefone */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Telefone / WhatsApp *
                    </label>

                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                      <input
                        type="tel"
                        name="phone"
                        value={formatPhone(formData.phone)}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            phone: e.target.value
                              .replace(/\D/g, '')
                              .slice(0, 11),
                          }))
                        }
                        required
                        placeholder="(11) 99999-9999"
                        maxLength={15}
                        className="w-full pl-12 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Cidade */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Cidade *
                    </label>

                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                        placeholder="Santa Rita do Sapucaí"
                        className="w-full pl-12 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* CNPJ */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      CNPJ do Comércio *
                    </label>

                    <div className="relative">
                      <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                      <input
                        type="text"
                        name="cnpj"
                        value={formatCNPJ(formData.cnpj)}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            cnpj: e.target.value
                              .replace(/\D/g, '')
                              .slice(0, 14),
                          }))
                        }
                        required
                        placeholder="00.000.000/0000-00"
                        maxLength={18}
                        className="w-full pl-12 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Nome comércio */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Nome do Comércio *
                    </label>

                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                      <input
                        type="text"
                        name="business_name"
                        value={formData.business_name}
                        onChange={handleChange}
                        required
                        placeholder="Meu Restaurante"
                        className="w-full pl-12 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Categoria */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-2">
                      Categoria do Comércio *
                    </label>

                    <div className="relative">
                      <Tags className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                        className="w-full pl-12 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all bg-white"
                      >
                        <option value="">Selecione uma categoria</option>
                        <option value="Pizzaria">Pizzaria</option>
                        <option value="Hamburgueria">Hamburgueria</option>
                        <option value="Lanchonete">Lanchonete</option>
                        <option value="Restaurante">Restaurante</option>
                        <option value="Distribuidora">Distribuidora</option>
                        <option value="Açaí">Açaí</option>
                        <option value="Padaria">Padaria</option>
                        <option value="Mercado">Mercado</option>
                        <option value="Marmitaria">Marmitaria</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>
                  </div>

                  {/* Botão */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-3.5 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-5 h-5 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Store className="w-5 h-5" />
                        Enviar Solicitação
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    Ao enviar, você concorda com nossos Termos de Uso e Política
                    de Privacidade
                  </p>
                </form>
              </div>

              <p className="text-center text-gray-600 mt-8">
                Já tem uma conta?{' '}
                <Link
                  to="/login"
                  className="text-orange-600 hover:underline font-semibold"
                >
                  Fazer login
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}