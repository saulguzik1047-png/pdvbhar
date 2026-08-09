import React, { useState } from 'react';
import { formatarMoeda } from './formatadores.js';
import LeitorNotaCamera from './LeitorNotaCamera.jsx';

export const Estoque = ({
  produtos,
  setProdutos,
  categoriasCustomizadas,
  setCategoriasCustomizadas,
  categoriasDivisiveis,
  setCategoriasDivisiveis,
  dispararMensagem,
  setCaixaDialogo,
  excluirProdutoDoEstoque,
  imprimirPainelRelatorio,
  processarNotaComIA,
  imagemAutomaticaProduto
}) => {
  // Estados locais exclusivos da tela de Estoque
  const [idProdutoSelecionadoEdicao, setIdProdutoSelecionadoEdicao] = useState(null);
  const [novoProdNome, setNovoProdNome] = useState('');
  const [novoProdCategoria, setNovoProdCategoria] = useState('');
  const [precoCusto, setPrecoCusto] = useState('');
  const [precoVenda, setPrecoVenda] = useState('');
  const [novoProdEstoqueMin, setNovoProdEstoqueMin] = useState('');
  const [novoProdImagem, setNovoProdImagem] = useState('');
  const [tipoProduto, setTipoProduto] = useState('padrao');
  const [novoProdEstoque, setNovoProdEstoque] = useState('');
  const [fatorConversao, setFatorConversao] = useState('');
  const [mostrarLeitorCamera, setMostrarLeitorCamera] = useState(false);
  const [filtroCategoria, setFiltroCategoria] = useState('Todos');

  // 1. Puxa as categorias para o dropdown
  const listaCategorias = [
    ...new Set([...categoriasCustomizadas, ...produtos.map((p) => p.category)])
  ];

  // 2. Cálculo automático da Margem de Lucro
  const custo = parseFloat(precoCusto) || 0;
  const venda = parseFloat(precoVenda) || 0;
  let margemCalculada = '% Lucro: 0.00%';
  let corMargem = '#94a3b8';
  
  if (custo > 0 && venda > custo) {
     const m = ((venda - custo) / custo) * 100;
     margemCalculada = `% Lucro: ${m.toFixed(2)}%`;
     corMargem = '#22c55e'; // Verde
  } else if (custo > 0 && venda < custo) {
     margemCalculada = 'Prejuízo!';
     corMargem = '#ef4444'; // Vermelho
  }

  // 3. Encontra a quantidade atual do produto selecionado
  const prodAtual = produtos.find(p => p.id === idProdutoSelecionadoEdicao);
  const qtdAtualDisplay = prodAtual ? prodAtual.estoque : 0;

  // 4. MATEMÁTICA DO RODAPÉ: Cálculos totais do estoque atual
  const totalItensEstoque = produtos.reduce((acc, p) => acc + p.estoque, 0);
  const custoTotalEstoque = produtos.reduce((acc, p) => acc + (p.estoque * p.precoCusto), 0);
  const vendaTotalEstoque = produtos.reduce((acc, p) => acc + (p.estoque * p.preco), 0);
  const lucroProjetadoTotal = vendaTotalEstoque - custoTotalEstoque;
  const produtosFiltrados = filtroCategoria === 'Todos' ? produtos : produtos.filter(p => p.category === filtroCategoria);

 // 5. Função para carregar um produto para edição
 const carregarProdutoParaEdicao = (nomeBuscado) => {
  const prod = produtos.find(p => p.nome === nomeBuscado);
  if (prod) {
    setIdProdutoSelecionadoEdicao(prod.id);
    setNovoProdNome(prod.nome);
    setNovoProdCategoria(prod.category);
    setPrecoCusto(prod.precoCusto);
    setPrecoVenda(prod.preco);
    setNovoProdEstoqueMin(prod.estoqueMinimo);
    setNovoProdImagem(prod.imagem || '');
    
    // Carrega o fator de conversão salvo ou deixa vazio se for unidade
    setFatorConversao(prod.fatorConversao > 1 ? prod.fatorConversao : '');
    setTipoProduto(prod.fatorConversao > 1 ? 'garrafa' : 'padrao');
  }
};

 // 6. Função de Salvar / Atualizar
 const handleSalvar = () => {
  if (!novoProdNome.trim()) {
    dispararMensagem('Erro', 'O nome do produto é obrigatório!');
    return;
  }
  
  const custoFinal = parseFloat(precoCusto) || 0;
  const vendaFinal = parseFloat(precoVenda) || 0;
  const minFinal = parseFloat(novoProdEstoqueMin) || 0;
  const fatorFinal = parseFloat(fatorConversao) || 1; // 🧠 O SEGREDO: Salva o fator ou define como 1 (unidade)

  if (idProdutoSelecionadoEdicao) {
    // ATUALIZAR PRODUTO EXISTENTE
    setProdutos(prev => prev.map(p => p.id === idProdutoSelecionadoEdicao ? {
      ...p,
      nome: novoProdNome,
      category: novoProdCategoria,
      precoCusto: custoFinal,
      preco: vendaFinal,
      estoqueMinimo: minFinal,
      imagem: novoProdImagem,
      fatorConversao: fatorFinal // 💾 Gravando no banco
    } : p));
    dispararMensagem('Sucesso', 'Produto atualizado com sucesso!');
  } else {
    // CRIAR NOVO PRODUTO
    const novoProduto = {
      id: Date.now(),
      nome: novoProdNome,
      category: novoProdCategoria,
      precoCusto: custoFinal,
      preco: vendaFinal,
      estoque: 0, 
      estoqueMinimo: minFinal,
      imagem: novoProdImagem,
      fatorConversao: fatorFinal, // 💾 Gravando no banco
      dataUltimaCompra: new Date().toISOString().split('T')[0]
    };
    setProdutos([...produtos, novoProduto]);
    setIdProdutoSelecionadoEdicao(novoProduto.id);
    dispararMensagem('Sucesso', 'Novo produto cadastrado!');
  }
};

  // 7. Função do Botão Laranja "Add" Estoque
  const handleAddEstoque = () => {
    if (!idProdutoSelecionadoEdicao) {
      dispararMensagem('Aviso', 'Salve o produto primeiro antes de dar entrada no estoque.');
      return;
    }
    const qtdEntrada = parseFloat(novoProdEstoque) || 0;
    if (qtdEntrada <= 0) return;

    let qtdFinalAdicionar = 0;
    const fator = parseFloat(fatorConversao) || 1;

    if (tipoProduto === 'caixa' || tipoProduto === 'garrafa' || tipoProduto === 'peso') {
      qtdFinalAdicionar = qtdEntrada * fator;
    } else {
      qtdFinalAdicionar = qtdEntrada;
    }

    setProdutos(prev => prev.map(p => p.id === idProdutoSelecionadoEdicao ? {
      ...p, estoque: p.estoque + qtdFinalAdicionar
    } : p));

    dispararMensagem('Estoque', `Foram adicionadas ${qtdFinalAdicionar} unidades ao estoque de ${novoProdNome}.`);
    setNovoProdEstoque('');
    setFatorConversao('');
  };

  // 8. Limpar formulário (Novo Produto)
  const handleLimpar = () => {
    setIdProdutoSelecionadoEdicao(null);
    setNovoProdNome('');
    setPrecoCusto('');
    setPrecoVenda('');
    setNovoProdEstoqueMin('');
    setNovoProdImagem('');
    setNovoProdEstoque('');
    setFatorConversao('');
    setTipoProduto('padrao');
  };

  return (
    <div className="single-container" style={{ background: '#0b1120', padding: '20px', minHeight: '100vh', color: '#fff' }}>
      
      {/* 🎛️ BOTÕES SUPERIORES */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={handleLimpar} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          Novo Produto
        </button>
        
        <button 
          onClick={() => setCaixaDialogo({
            titulo: 'Nova Categoria',
            mensagem: 'Digite o nome da nova categoria:',
            tipo: 'prompt_categoria',
            onConfirm: (nomeCat, divisivel) => {
              if(nomeCat) {
                setCategoriasCustomizadas([...categoriasCustomizadas, nomeCat]);
                if(divisivel) setCategoriasDivisiveis([...categoriasDivisiveis, nomeCat]);
              }
            }
          })} 
          style={{ background: '#a855f7', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          Criar Categoria
        </button>

        <button onClick={() => idProdutoSelecionadoEdicao ? excluirProdutoDoEstoque(idProdutoSelecionadoEdicao, novoProdNome) : null} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          Excluir
        </button>

        <button onClick={handleSalvar} style={{ background: '#22c55e', color: 'white', border: 'none', padding: '10px 30px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          Salvar
        </button>

        <button 
          onClick={() => setMostrarLeitorCamera(!mostrarLeitorCamera)} 
          style={{ background: '#6366f1', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <i className="fas fa-camera"></i> {mostrarLeitorCamera ? 'Fechar Câmera' : 'Abrir Câmera (OCR)'}
        </button>

        <input 
          type="file" 
          id="uploadNotaIA" 
          accept="image/*,application/pdf" 
          style={{ display: 'none' }} 
          onChange={processarNotaComIA} 
        />
        <button 
          onClick={() => document.getElementById('uploadNotaIA').click()} 
          style={{ background: '#0ea5e9', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <i className="fas fa-file-invoice"></i> Importar Nota
        </button>
      </div>

      {/* 👇 GAVETA DISCRETA: O LEITOR DA CÂMERA */}
      {mostrarLeitorCamera && (
        <div style={{ background: '#1e293b', borderRadius: '12px', padding: '20px', marginBottom: '25px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', border: '1px solid #334155' }}>
          <LeitorNotaCamera />
        </div>
      )}

      {/* 🗃️ PAINEL ESCURO DE EDIÇÃO */}
      <div style={{ background: '#1e293b', borderRadius: '12px', padding: '25px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)' }}>
        <h3 style={{ color: '#f97316', marginTop: 0, marginBottom: '20px', borderBottom: '1px solid #334155', paddingBottom: '10px' }}>
          {idProdutoSelecionadoEdicao ? 'Edição de Produto' : 'Cadastrando Novo Produto'}
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 220px', gap: '25px' }}>
          
          {/* COLUNA 1 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Procurar Produto</label>
              <div style={{ position: 'relative' }}>
                <i className="fas fa-search" style={{ position: 'absolute', left: '10px', top: '12px', color: '#64748b' }}></i>
                <input 
                  type="text" 
                  list="lista-produtos-edit"
                  placeholder="Procurar produto para editar..." 
                  onChange={(e) => carregarProdutoParaEdicao(e.target.value)}
                  style={{ width: '100%', padding: '10px 10px 10px 35px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }} 
                />
                <datalist id="lista-produtos-edit">
                  {produtos.map(p => <option key={p.id} value={p.nome} />)}
                </datalist>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Categoria</label>
              <select value={novoProdCategoria} onChange={(e) => setNovoProdCategoria(e.target.value)} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }}>
                {listaCategorias.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Preço de Venda (R$)</label>
              <input type="number" step="0.05" value={precoVenda} onChange={(e) => setPrecoVenda(e.target.value)} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Quantidade Mínima (Alerta)</label>
              <input type="number" value={novoProdEstoqueMin} onChange={(e) => setNovoProdEstoqueMin(e.target.value)} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Quantidade Atual em Estoque</label>
              <input type="number" value={qtdAtualDisplay} disabled style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#64748b', borderRadius: '6px', boxSizing: 'border-box', cursor: 'not-allowed' }} />
            </div>
          </div>

          {/* COLUNA 2 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Nome do Produto</label>
              <input type="text" value={novoProdNome} onChange={(e) => setNovoProdNome(e.target.value)} placeholder="Ex: Brahma Lata" style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Preço de Custo (R$)</label>
              <input type="number" step="0.01" value={precoCusto} onChange={(e) => setPrecoCusto(e.target.value)} style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>

            <div>
              <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'block' }}>Margem de Lucro</label>
              <div style={{ width: '100%', padding: '10px', background: '#0f172a', border: '1px solid #334155', color: corMargem, borderRadius: '6px', boxSizing: 'border-box', fontWeight: 'bold' }}>
                {margemCalculada}
              </div>
            </div>

            {/* ENTRADA DE ESTOQUE INTELIGENTE */}
            <div style={{ background: '#090f17', padding: '10px', borderRadius: '8px', border: '1px solid #334155' }}>
              <label style={{ fontSize: '11px', color: '#f97316', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                <span>Entrada de Mercadoria</span>
                <select value={tipoProduto} onChange={(e) => setTipoProduto(e.target.value)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '10px', outline: 'none' }}>
                  <option value="padrao">Unidade</option>
                  <option value="caixa">Caixa</option>
                  <option value="garrafa">Garrafa (Doses)</option>
                </select>
              </label>

              {(tipoProduto === 'caixa' || tipoProduto === 'garrafa') && (
                <input 
                  type="number" 
                  placeholder={tipoProduto === 'caixa' ? "Unidades por Caixa (Ex: 24)" : "Doses por Garrafa (Ex: 20)"}
                  value={fatorConversao} 
                  onChange={(e) => setFatorConversao(e.target.value)} 
                  style={{ width: '100%', padding: '8px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px', boxSizing: 'border-box', marginBottom: '8px', fontSize: '11px' }} 
                />
              )}

              <div style={{ display: 'flex' }}>
                <input type="number" placeholder="Add estoque..." value={novoProdEstoque} onChange={(e) => setNovoProdEstoque(e.target.value)} style={{ flex: 1, padding: '10px', background: '#0f172a', border: '1px solid #334155', color: '#fff', borderRadius: '6px 0 0 6px', boxSizing: 'border-box' }} />
                <button onClick={handleAddEstoque} style={{ background: '#f97316', color: 'white', border: 'none', padding: '0 15px', borderRadius: '0 6px 6px 0', fontWeight: 'bold', cursor: 'pointer' }}>
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* COLUNA 3: PREVIEW DA IMAGEM */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
            <label style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>Preview da Imagem</label>
            <div style={{ width: '120px', height: '120px', background: '#0f172a', border: '2px dashed #334155', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              {novoProdImagem ? (
                <img src={novoProdImagem} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <i className="fas fa-image" style={{ fontSize: '30px', color: '#334155' }}></i>
              )}
            </div>
            <input 
              type="text" 
              value={novoProdImagem} 
              onChange={(e) => setNovoProdImagem(e.target.value)} 
              placeholder="Cole o link da imagem..." 
              style={{ width: '100%', padding: '8px', background: '#0f172a', border: '1px solid #334155', color: '#94a3b8', borderRadius: '6px', fontSize: '11px', textAlign: 'center' }} 
            />
          </div>
        </div>
      </div>

      {/* 📊 SESSÃO INFERIOR: RELATÓRIO DE ESTOQUE */}
      <div style={{ background: '#1e293b', borderRadius: '12px', marginTop: '25px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)', overflow: 'hidden' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 25px 15px 25px', borderBottom: '1px solid #334155', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ color: '#f97316', margin: 0 }}>Relatório de Estoque</h3>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* 🔍 CAIXA SELETORA DE CATEGORIAS */}
            <select 
              value={filtroCategoria} 
              onChange={(e) => setFiltroCategoria(e.target.value)}
              style={{ background: '#0f172a', color: '#fff', border: '1px solid #334155', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', outline: 'none', cursor: 'pointer' }}
            >
              <option value="Todos">Todas as Categorias</option>
              {listaCategorias.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <button onClick={() => imprimirPainelRelatorio(produtosFiltrados, filtroCategoria)} style={{ background: 'transparent', color: '#38bdf8', border: '1px solid #38bdf8', padding: '6px 12px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer' }}>
              <i className="fas fa-print"></i> Imprimir Relatório
            </button>
          </div>
        </div>

        <div className="wrapper-tabela-scroll" style={{ padding: '0 10px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
            <thead>
              <tr style={{ color: '#94a3b8', fontSize: '12px', borderBottom: '2px solid #334155' }}>
                <th style={{ padding: '10px' }}>Img</th>
                <th>Produto / Min.</th>
                <th>Categoria</th>
                <th>Custo</th>
                <th>Venda</th>
                <th>Estoque</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {/* 🧠 AGORA A TABELA RENDERIZA APENAS OS PRODUTOS FILTRADOS */}
              {produtosFiltrados.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #334155', fontSize: '13px' }}>
                  <td style={{ padding: '10px' }}>
                    <img src={p.imagem || imagemAutomaticaProduto(p.nome, p.category)} alt={p.nome} width="40" height="40" style={{ borderRadius: '6px', objectFit: 'cover' }} />
                  </td>
                  <td style={{ textAlign: 'left' }}>
                    <strong style={{ display: 'block', color: 'white' }}>{p.nome}</strong>
                    <small style={{ color: '#64748b' }}>Mínimo: {p.estoqueMinimo}</small>
                  </td>
                  <td style={{ color: '#cbd5e1' }}>{p.category}</td>
                  <td style={{ color: '#ef4444' }}>{formatarMoeda(p.precoCusto)}</td>
                  <td style={{ color: '#22c55e', fontWeight: 'bold' }}>{formatarMoeda(p.preco)}</td>
                  <td style={{ color: p.estoque <= p.estoqueMinimo ? '#ef4444' : '#38bdf8', fontWeight: 'bold', fontSize: '15px' }}>
                    {p.estoque}
                  </td>
                  <td>
                    <button onClick={() => excluirProdutoDoEstoque(p.id, p.nome)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>
                      <i className="fas fa-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
              {produtosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ padding: '20px', color: '#64748b' }}>Nenhum produto encontrado nesta categoria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 💰 RODAPÉ CORRIGIDO: RESUMO FINANCEIRO DO ESTOQUE */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', background: '#0f172a', padding: '15px 25px 50px 25px', borderTop: '1px solid #334155', fontSize: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <i className="fas fa-boxes" style={{ color: '#94a3b8' }}></i>
            <span style={{ color: '#94a3b8' }}>Total de Itens:</span>
            <strong style={{ color: '#fff', fontSize: '14px' }}>{totalItensEstoque} un.</strong>
          </div>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <i className="fas fa-arrow-down" style={{ color: '#ef4444' }}></i>
            <span style={{ color: '#94a3b8' }}>Custo Parado:</span>
            <strong style={{ color: '#ef4444', fontSize: '14px' }}>{formatarMoeda(custoTotalEstoque)}</strong>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <i className="fas fa-arrow-up" style={{ color: '#22c55e' }}></i>
            <span style={{ color: '#94a3b8' }}>Venda Estimada:</span>
            <strong style={{ color: '#22c55e', fontSize: '14px' }}>{formatarMoeda(vendaTotalEstoque)}</strong>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', background: '#1e293b', padding: '6px 12px', borderRadius: '6px' }}>
            <i className="fas fa-chart-line" style={{ color: '#38bdf8' }}></i>
            <span style={{ color: '#94a3b8' }}>Lucro Projetado:</span>
            <strong style={{ color: '#38bdf8', fontSize: '14px' }}>{formatarMoeda(lucroProjetadoTotal)}</strong>
          </div>
        </div>
        
      </div>
    </div>
  );
};