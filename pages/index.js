import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FiArrowRight,
  FiCode,
  FiDatabase,
  FiSearch,
  FiShield,
  FiX,
} from 'react-icons/fi';

import { Header } from '../components/Header';
import styles from '../styles/home.module.scss';
import explorerStyles from '../styles/resourceExplorer.module.scss';

const resources = [
  {
    id: 'cep',
    name: 'CEP',
    category: 'Geográfico',
    description:
      'Encontre endereço, bairro, cidade e coordenadas a partir de um CEP.',
    endpoint: '/api/cep/v2/{cep}',
    fields: [{ name: 'cep', label: 'CEP', placeholder: '01310-930' }],
  },
  {
    id: 'cnpj',
    name: 'CNPJ',
    category: 'Empresarial',
    description: 'Consulte dados cadastrais de empresas brasileiras.',
    endpoint: '/api/cnpj/v1/{cnpj}',
    fields: [{ name: 'cnpj', label: 'CNPJ', placeholder: 'Digite o CNPJ' }],
  },
  {
    id: 'cpf',
    name: 'CPF',
    category: 'Empresarial',
    description: 'Valide um CPF sem armazenar ou compartilhar seus dados.',
    endpoint: '/api/cpf/v1/{cpf}',
    fields: [{ name: 'cpf', label: 'CPF', placeholder: 'Digite o CPF' }],
  },
  {
    id: 'ddd',
    name: 'DDD',
    category: 'Geográfico',
    description: 'Descubra o estado e as cidades atendidas por um DDD.',
    endpoint: '/api/ddd/v2/{ddd}',
    fields: [{ name: 'ddd', label: 'DDD', placeholder: '11' }],
  },
  {
    id: 'banks',
    name: 'Bancos',
    category: 'Financeiro',
    description: 'Liste instituições bancárias e consulte um banco por código.',
    endpoint: '/api/banks/v1',
    fields: [],
  },
  {
    id: 'exchange',
    name: 'Moedas',
    category: 'Financeiro',
    description: 'Veja as moedas disponíveis para cotações.',
    endpoint: '/api/cambio/v1/moedas',
    fields: [],
  },
  {
    id: 'holidays',
    name: 'Feriados',
    category: 'Geral',
    description: 'Consulte os feriados nacionais de um determinado ano.',
    endpoint: '/api/feriados/v1/{ano}',
    fields: [{ name: 'ano', label: 'Ano', placeholder: '2026' }],
  },
  {
    id: 'uf',
    name: 'Estados',
    category: 'Geográfico',
    description: 'Consulte a lista de estados e seus códigos oficiais.',
    endpoint: '/api/ibge/uf/v1',
    fields: [],
  },
  {
    id: 'pix',
    name: 'Participantes PIX',
    category: 'Financeiro',
    description: 'Consulte instituições participantes do sistema PIX.',
    endpoint: '/api/pix/v1/participants',
    fields: [],
  },
  {
    id: 'rates',
    name: 'Taxas',
    category: 'Financeiro',
    description: 'Acesse taxas econômicas disponibilizadas pela API.',
    endpoint: '/api/taxas/v1',
    fields: [],
  },
  {
    id: 'universities',
    name: 'Universidades',
    category: 'Geral',
    description: 'Encontre universidades e instituições de ensino superior.',
    endpoint: '/api/universities/v1',
    fields: [],
  },
  {
    id: 'ncm',
    name: 'NCM',
    category: 'Empresarial',
    description: 'Consulte a classificação fiscal de mercadorias.',
    endpoint: '/api/ncm/v1/{code}',
    fields: [{ name: 'code', label: 'Código NCM', placeholder: '01012100' }],
  },
  {
    id: 'isbn',
    name: 'ISBN',
    category: 'Geral',
    description: 'Busque informações editoriais de um livro.',
    endpoint: '/api/isbn/v1/{isbn}',
    fields: [{ name: 'isbn', label: 'ISBN', placeholder: '9788535902770' }],
  },
  {
    id: 'hospitals',
    name: 'Hospitais',
    category: 'Saúde',
    description: 'Pesquise estabelecimentos de saúde da base pública.',
    endpoint: '/api/hospitais/v1',
    fields: [],
  },
  {
    id: 'status',
    name: 'Status da API',
    category: 'Geral',
    description: 'Verifique a disponibilidade dos serviços da BrasilAPI.',
    endpoint: '/api/status/v1',
    fields: [],
  },
  {
    id: 'geolocation',
    name: 'Geolocalização',
    category: 'Geográfico',
    description: 'Consulte dados aproximados de localização por IP.',
    endpoint: '/api/geolocation/v1',
    fields: [],
  },
  {
    id: 'cptec-cities',
    name: 'Cidades CPTEC',
    category: 'Geográfico',
    description: 'Consulte cidades disponíveis para previsões meteorológicas.',
    endpoint: '/api/cptec/v1/cidade',
    fields: [],
  },
  {
    id: 'cptec-forecast',
    name: 'Previsão do tempo',
    category: 'Geográfico',
    description:
      'Consulte a previsão meteorológica por cidade e quantidade de dias.',
    endpoint: '/api/cptec/v1/clima/previsao/{cityCode}/{days}',
    fields: [
      { name: 'cityCode', label: 'Código da cidade', placeholder: '244' },
      { name: 'days', label: 'Dias', placeholder: '3' },
    ],
  },
  {
    id: 'cvm-brokers',
    name: 'Corretoras',
    category: 'Financeiro',
    description: 'Liste corretoras registradas na CVM.',
    endpoint: '/api/cvm/corretoras/v1',
    fields: [],
  },
  {
    id: 'cvm-funds',
    name: 'Fundos de investimento',
    category: 'Financeiro',
    description: 'Consulte fundos de investimento e seus dados cadastrais.',
    endpoint: '/api/cvm/fundos/v1',
    fields: [],
  },
  {
    id: 'business-days',
    name: 'Dias úteis',
    category: 'Geral',
    description: 'Liste os dias úteis entre duas datas.',
    endpoint:
      '/api/diasuteis/v1?dataInicial={dataInicial}&dataFinal={dataFinal}',
    fields: [
      { name: 'dataInicial', label: 'Data inicial', placeholder: '2026-01-01' },
      { name: 'dataFinal', label: 'Data final', placeholder: '2026-01-31' },
    ],
  },
  {
    id: 'election-years',
    name: 'Anos eleitorais',
    category: 'Geral',
    description: 'Consulte os anos eleitorais disponíveis no TSE.',
    endpoint: '/api/eleicoes/anos-eleitorais',
    fields: [],
  },
  {
    id: 'fipe-brands',
    name: 'Marcas FIPE',
    category: 'Financeiro',
    description: 'Liste marcas de carros, motos ou caminhões na tabela FIPE.',
    endpoint: '/api/fipe/marcas/v1/{vehicleType}',
    fields: [
      { name: 'vehicleType', label: 'Tipo de veículo', placeholder: 'carros' },
    ],
  },
  {
    id: 'fipe-tables',
    name: 'Tabelas FIPE',
    category: 'Financeiro',
    description: 'Consulte as tabelas de referência disponíveis na FIPE.',
    endpoint: '/api/fipe/tabelas/v1',
    fields: [],
  },
  {
    id: 'ibge-cities',
    name: 'Municípios IBGE',
    category: 'Geográfico',
    description: 'Liste os municípios de uma unidade federativa.',
    endpoint: '/api/ibge/municipios/v1/{uf}',
    fields: [{ name: 'uf', label: 'UF', placeholder: 'SP' }],
  },
  {
    id: 'ibge-regions',
    name: 'Regiões IBGE',
    category: 'Geográfico',
    description: 'Consulte regiões e estados associados aos códigos IBGE.',
    endpoint: '/api/ibge/regioes/v1',
    fields: [],
  },
  {
    id: 'ibge-cnae',
    name: 'CNAE',
    category: 'Empresarial',
    description:
      'Consulte classes, grupos e divisões de atividades econômicas.',
    endpoint: '/api/ibge/cnae/v1/classes',
    fields: [],
  },
  {
    id: 'ibpt-version',
    name: 'Versão IBPT',
    category: 'Empresarial',
    description: 'Consulte a versão vigente da tabela tributária IBPT.',
    endpoint: '/api/ibpt/versao/v1',
    fields: [],
  },
  {
    id: 'igpm',
    name: 'IGP-M',
    category: 'Financeiro',
    description: 'Consulte os últimos índices do IGP-M.',
    endpoint: '/api/indices/igpm/v1/ultimos',
    fields: [],
  },
  {
    id: 'cid10',
    name: 'CID-10',
    category: 'Saúde',
    description:
      'Consulte códigos e descrições da Classificação Internacional de Doenças.',
    endpoint: '/api/oms/cid10/v1',
    fields: [],
  },
  {
    id: 'registrobr',
    name: 'Registro.br',
    category: 'Empresarial',
    description: 'Verifique a disponibilidade de um domínio brasileiro.',
    endpoint: '/api/registrobr/v1/{domain}',
    fields: [
      { name: 'domain', label: 'Domínio', placeholder: 'exemplo.com.br' },
    ],
  },
  {
    id: 'solar',
    name: 'Incidência solar',
    category: 'Geográfico',
    description: 'Consulte a incidência solar estimada por localização.',
    endpoint: '/api/solar/v1?location={location}',
    fields: [
      { name: 'location', label: 'Localização', placeholder: 'São Paulo, SP' },
    ],
  },
  {
    id: 'tickers-stocks',
    name: 'Ações B3',
    category: 'Financeiro',
    description: 'Consulte a lista de ações negociadas na B3.',
    endpoint: '/api/tickers/b3/acoes/v1',
    fields: [],
  },
  {
    id: 'tickers-funds',
    name: 'Fundos B3',
    category: 'Financeiro',
    description: 'Consulte fundos listados na B3 por tipo.',
    endpoint: '/api/tickers/b3/fundos/v1/{typeFund}',
    fields: [{ name: 'typeFund', label: 'Tipo de fundo', placeholder: 'ETF' }],
  },
  {
    id: 'tuss-search',
    name: 'Busca TUSS',
    category: 'Saúde',
    description: 'Pesquise procedimentos e termos da tabela TUSS.',
    endpoint: '/api/tuss/v1/search?q={q}',
    fields: [{ name: 'q', label: 'Termo de busca', placeholder: 'consulta' }],
  },
];

const categories = [
  'Todos',
  ...new Set(resources.map((resource) => resource.category)),
];

function buildEndpoint(resource, values) {
  return resource.endpoint.replace(/\{([^}]+)\}/g, (_, field) =>
    encodeURIComponent(values[field] || '')
  );
}

export default function Index() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todos');
  const [selected, setSelected] = useState(null);
  const [values, setValues] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [recentIds, setRecentIds] = useState([]);
  const searchRef = useRef(null);

  useEffect(() => {
    const storedRecents = window.localStorage.getItem(
      'brasilapi-recent-resources'
    );
    if (storedRecents) setRecentIds(JSON.parse(storedRecents));

    const focusSearch = (event) => {
      if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  const filteredResources = useMemo(
    () =>
      resources.filter((resource) => {
        const matchesCategory =
          category === 'Todos' || resource.category === category;
        const text =
          `${resource.name} ${resource.description} ${resource.category}`.toLowerCase();
        return matchesCategory && text.includes(query.toLowerCase());
      }),
    [category, query]
  );

  function selectResource(resource) {
    setSelected(resource);
    setValues(
      Object.fromEntries(resource.fields.map((field) => [field.name, '']))
    );
    setResult(null);
    setError('');
    const nextRecents = [
      resource.id,
      ...recentIds.filter((id) => id !== resource.id),
    ].slice(0, 4);
    setRecentIds(nextRecents);
    window.localStorage.setItem(
      'brasilapi-recent-resources',
      JSON.stringify(nextRecents)
    );
  }

  const recentResources = recentIds
    .map((id) => resources.find((resource) => resource.id === id))
    .filter(Boolean);
  const quickResources = recentResources.length
    ? recentResources
    : resources.filter((resource) =>
        ['cep', 'cnpj', 'fipe-brands', 'pix'].includes(resource.id)
      );

  async function runSearch(event) {
    event.preventDefault();
    if (!selected) return;
    const missing = selected.fields.find(
      (field) => !values[field.name]?.trim()
    );
    if (missing) {
      setError(
        `Informe o valor de ${missing.label.toLowerCase()} para continuar.`
      );
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const response = await fetch(buildEndpoint(selected, values));
      const body = await response.json();
      if (!response.ok)
        throw new Error(
          body.message || 'Não foi possível concluir a consulta.'
        );
      setResult(body);
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível concluir a consulta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>BrasilAPI | Consulte recursos públicos</title>
        <meta
          name="description"
          content="Explore e consulte os recursos públicos disponíveis na BrasilAPI."
        />
      </Head>
      <Header />
      <main className={styles.mainContainer}>
        <section className={explorerStyles.hero}>
          <div className={explorerStyles.heroContent}>
            <span className={explorerStyles.eyebrow}>
              <span />
              BRASILAPI EXPLORER
            </span>
            <h1>
              Pesquise recursos
              <br />
              <em>do Brasil.</em>
            </h1>
            <p>
              Uma forma simples de encontrar e testar os dados públicos
              disponíveis na BrasilAPI.
            </p>
            <div className={explorerStyles.heroActions}>
              <a href="#recursos" className={explorerStyles.primaryButton}>
                Explorar recursos
                <FiArrowRight />
              </a>
              <Link href="/docs" className={explorerStyles.textLink}>
                <span>
                  Ver documentação
                  <FiCode />
                </span>
              </Link>
            </div>
          </div>
          <div className={explorerStyles.heroVisual} aria-hidden="true">
            <div
              className={`${explorerStyles.orbit} ${explorerStyles.orbitOne}`}
            />
            <div
              className={`${explorerStyles.orbit} ${explorerStyles.orbitTwo}`}
            />
            <div className={explorerStyles.apiCard}>
              <div className={explorerStyles.apiDots}>
                <span />
                <span />
                <span />
              </div>
              <p>
                GET
                <b>/api/cep/v2/01310930</b>
              </p>
              <div className={explorerStyles.codeLine}>
                <span>status</span>
                <strong>200</strong>
              </div>
              <div className={explorerStyles.codeLine}>
                <span>city</span>
                <strong>São Paulo</strong>
              </div>
              <div className={explorerStyles.codeLine}>
                <span>state</span>
                <strong>SP</strong>
              </div>
            </div>
          </div>
        </section>
        <section className={explorerStyles.explorer} id="recursos">
          <div className={explorerStyles.quickStart}>
            <div className={explorerStyles.quickIntro}>
              <span className={explorerStyles.kicker}>
                {recentResources.length
                  ? 'CONTINUE DE ONDE PAROU'
                  : 'COMECE POR AQUI'}
              </span>
              <h2>
                {recentResources.length
                  ? 'Seus acessos recentes'
                  : 'Consultas populares'}
              </h2>
            </div>
            <div className={explorerStyles.quickGrid}>
              {quickResources.map((resource) => (
                <button
                  type="button"
                  key={resource.id}
                  onClick={() => selectResource(resource)}
                  className={explorerStyles.quickCard}
                >
                  <span className={explorerStyles.quickIcon}>
                    <FiDatabase />
                  </span>
                  <span>
                    <strong>{resource.name}</strong>
                    <small>{resource.category}</small>
                  </span>
                  <FiArrowRight />
                </button>
              ))}
            </div>
          </div>
          <div className={explorerStyles.sectionIntro}>
            <div>
              <span className={explorerStyles.kicker}>
                CENTRAL DE CONSULTAS
              </span>
              <h2>Encontre um recurso</h2>
            </div>
            <p>
              {filteredResources.length}
              recursos disponíveis para consulta local
            </p>
          </div>
          <div className={explorerStyles.toolbar}>
            <label
              className={explorerStyles.searchBox}
              htmlFor="resource-search"
            >
              <FiSearch />
              <input
                id="resource-search"
                ref={searchRef}
                aria-label="Buscar recursos"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Busque por nome ou descrição..."
              />
              <kbd>/</kbd>
            </label>
            <div
              className={explorerStyles.filters}
              role="group"
              aria-label="Filtrar por categoria"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={
                    category === item ? explorerStyles.activeFilter : ''
                  }
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className={explorerStyles.resourceGrid}>
            {filteredResources.map((resource) => (
              <button
                type="button"
                key={resource.id}
                className={`${explorerStyles.resourceCard} ${
                  selected?.id === resource.id
                    ? explorerStyles.selectedCard
                    : ''
                }`}
                onClick={() => selectResource(resource)}
              >
                <span className={explorerStyles.cardIcon}>
                  <FiDatabase />
                </span>
                <span className={explorerStyles.cardCategory}>
                  {resource.category}
                </span>
                <strong>{resource.name}</strong>
                <span>{resource.description}</span>
                <small>
                  Consultar
                  <FiArrowRight />
                </small>
              </button>
            ))}
            {!filteredResources.length && (
              <div className={explorerStyles.emptyState}>
                Nenhum recurso encontrado. Tente outra busca.
              </div>
            )}
          </div>
        </section>
        <section className={explorerStyles.queryPanel} aria-live="polite">
          {!selected ? (
            <div className={explorerStyles.queryPlaceholder}>
              <FiSearch />
              <h2>Selecione um recurso para começar</h2>
              <p>
                Escolha um cartão acima e faça uma consulta pontual no endpoint
                correspondente.
              </p>
            </div>
          ) : (
            <div className={explorerStyles.queryContent}>
              <div className={explorerStyles.queryHeader}>
                <div>
                  <span className={explorerStyles.kicker}>
                    {selected.category}
                  </span>
                  <h2>
                    Consultar
                    {selected.name}
                  </h2>
                  <p>
                    Endpoint:
                    <code>{selected.endpoint}</code>
                  </p>
                </div>
                <button
                  type="button"
                  className={explorerStyles.closeButton}
                  onClick={() => setSelected(null)}
                  aria-label="Fechar consulta"
                >
                  <FiX />
                </button>
              </div>
              <form onSubmit={runSearch} className={explorerStyles.queryForm}>
                {selected.fields.length ? (
                  selected.fields.map((field) => (
                    <label htmlFor={`resource-${field.name}`} key={field.name}>
                      {field.label}
                      <input
                        id={`resource-${field.name}`}
                        value={values[field.name] || ''}
                        onChange={(event) => {
                          setValues({
                            ...values,
                            [field.name]: event.target.value,
                          });
                        }}
                        placeholder={field.placeholder}
                        aria-label={field.label}
                      />
                    </label>
                  ))
                ) : (
                  <p className={explorerStyles.noParams}>
                    Este recurso não precisa de parâmetros. Execute a consulta
                    para carregar os dados disponíveis.
                  </p>
                )}
                <button
                  type="submit"
                  className={explorerStyles.primaryButton}
                  disabled={loading}
                >
                  {loading ? 'Consultando...' : 'Executar consulta'}
                  <FiArrowRight />
                </button>
              </form>
              {error && (
                <div className={explorerStyles.errorMessage}>{error}</div>
              )}
              {result && (
                <pre className={explorerStyles.result}>
                  {JSON.stringify(result, null, 2)}
                </pre>
              )}
            </div>
          )}
        </section>
        <section className={explorerStyles.responsible}>
          <FiShield />
          <div>
            <strong>Use com responsabilidade</strong>
            <p>
              Faça consultas pontuais, como uma pessoa real requisitando um
              dado. Não use loops, crawling ou full scan dos dados da API.
            </p>
          </div>
          <Link href="/#termos-de-uso">
            <span>
              Ler termos
              <FiArrowRight />
            </span>
          </Link>
        </section>
        <section className={styles.terms} id="termos-de-uso">
          <h2>Termos de uso</h2>
          <p>
            O BrasilAPI é uma iniciativa feita de brasileiros para brasileiros.
            O volume de consultas deve ter a natureza de uma pessoa real
            requisitando um determinado dado.
          </p>
          <div className={styles.termsList}>
            <h3>Nunca faça</h3>
            <ul>
              <li>
                Requisições em loop, como consultar CEPs de 00000000 até
                99999999.
              </li>
              <li>
                Automatização para crawling ou full scan dos dados da API.
              </li>
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
