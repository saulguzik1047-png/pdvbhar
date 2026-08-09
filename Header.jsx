import React from 'react';

export const Header = ({
  nomeSoftware,
  telaAtual,
  proximaTelaPendente,
  navegarPara,
  autenticado,
  usuarioLogado,
  sincronizarDadosNuvem,
  logoutSistema
}) => {
  return (
    <div
      className="topbar"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: '50px', padding: '4px 10px', gap: '10px', background: '#0f172a',
        borderBottom: '1px solid #334155'
      }}
    >
      <div
        className="bar-logo"
        style={{ position: 'static', transform: 'none', fontSize: '24px', fontWeight: '900', color: '#f97316', letterSpacing: '1px', whiteSpace: 'nowrap' }}
      >
        {nomeSoftware}
      </div>

      <div className="topbar-menu" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          className={telaAtual === 'pdv' ? 'active' : ''}
          onClick={() => navegarPara('pdv')}
          style={{
            display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '65px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
            border: telaAtual === 'pdv' ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'pdv' ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <i className="fas fa-calculator" style={{ fontSize: '14px' }}></i> PDV
        </button>

        <button
          className={telaAtual === 'estoque' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'estoque') ? 'active' : ''}
          onClick={() => navegarPara('estoque')}
          style={{
            display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '72px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
            border: telaAtual === 'estoque' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'estoque') ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'estoque' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'estoque') ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <i className="fas fa-boxes" style={{ fontSize: '14px' }}></i> Estoq.
        </button>

        <button
          className={telaAtual === 'auditoria' ? 'active' : ''}
          onClick={() => navegarPara('auditoria')}
          style={{
            display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '78px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
            border: telaAtual === 'auditoria' ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'auditoria' ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <i className="fas fa-clipboard-list" style={{ fontSize: '14px' }}></i> Audit.
        </button>

        <button
          className={telaAtual === 'clientes' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'clientes') ? 'active' : ''}
          onClick={() => navegarPara('clientes')}
          style={{
            display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '74px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
            border: telaAtual === 'clientes' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'clientes') ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'clientes' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'clientes') ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <i className="fas fa-users" style={{ fontSize: '14px' }}></i> Clientes
        </button>

        <button
          className={telaAtual === 'financeiro' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'financeiro') ? 'active' : ''}
          onClick={() => navegarPara('financeiro')}
          style={{
            display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '84px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
            border: telaAtual === 'financeiro' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'financeiro') ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'financeiro' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'financeiro') ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <i className="fas fa-chart-line" style={{ fontSize: '14px' }}></i> Financ.
        </button>

        <button
          className={telaAtual === 'crediario' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'crediario') ? 'active' : ''}
          onClick={() => navegarPara('crediario')}
          style={{
            display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '78px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
            border: telaAtual === 'crediario' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'crediario') ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'crediario' || (telaAtual === 'login_gerencial' && proximaTelaPendente === 'crediario') ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          }}
        >
          <i className="fas fa-book-dead" style={{ fontSize: '14px' }}></i> Fiados
        </button>

        {autenticado && usuarioLogado && usuarioLogado.perfil === 'admin' && (
          <button
            className={telaAtual === 'seguranca' ? 'active' : ''}
            onClick={() => navegarPara('seguranca')}
            style={{
              display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '75px', height: '40px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold', gap: '4px', cursor: 'pointer', transition: 'all 0.2s',
              border: telaAtual === 'seguranca' ? '2px solid #f97316' : '2px solid #334155', background: telaAtual === 'seguranca' ? '#f97316' : '#1e293b', color: '#ffffff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            }}
          >
            <i className="fas fa-user-shield" style={{ fontSize: '14px' }}></i> Acessos
          </button>
        )}
      </div>
      
      <div className="user-info" style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px' }}>
        <span style={{ whiteSpace: 'nowrap', color: '#cbd5e1' }}>
          <i className="fas fa-circle" style={{ color: autenticado ? '#22c55e' : '#cbd5e1', fontSize: '8px' }}></i>{' '}
          {autenticado && usuarioLogado ? usuarioLogado.usuario.toUpperCase() : 'Bloqueado'}
        </span>
        
        {autenticado && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button onClick={sincronizarDadosNuvem} title="Sincronizar com a Nuvem" style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <i className="fas fa-cloud-upload-alt"></i> Sinc.
            </button>
            <button onClick={logoutSistema} title="Sair do Sistema" style={{ background: '#334155', border: 'none', color: '#f87171', cursor: 'pointer', padding: '6px 10px', borderRadius: '6px', fontSize: '10px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Sair <i className="fas fa-sign-out-alt"></i>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};