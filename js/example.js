import { create } from "./state.js";

export function example() {
  return create({
    personal: [
      {
        name: "Marina Costa Ribeiro",
        role: "Desenvolvedora de Software Full Stack",
        email: "marina@example.com",
        phone: "(11) 90000-0000",
        city: "São Paulo",
        state: "SP",
        linkedin: "linkedin.com/in/marina-exemplo",
        github: "github.com/marina-exemplo",
        website: "marina.example.com",
      },
    ],
    summary: [
      {
        text: "Desenvolvedora de software com cinco anos de experiência na criação de aplicações web e APIs para os setores de logística e varejo. Trabalho com TypeScript, React, Node.js e PostgreSQL, do desenho das interfaces à publicação em produção. Tenho experiência em modernização de sistemas, testes automatizados e análise de desempenho. Gosto de trabalhar com equipes de produto e design para transformar processos complexos em ferramentas simples de usar.",
      },
    ],
    skills: [
      {
        name: "Linguagens",
        text: "TypeScript, JavaScript, Python, SQL, HTML e CSS.",
      },
      {
        name: "Frontend",
        text: "React, Next.js, interfaces responsivas, acessibilidade e design systems.",
      },
      {
        name: "Backend e integrações",
        text: "Node.js, NestJS, Express, APIs REST, GraphQL e autenticação OAuth 2.0.",
      },
      {
        name: "Bancos de dados",
        text: "PostgreSQL, MongoDB, Redis, modelagem relacional e otimização de consultas.",
      },
      {
        name: "Testes e qualidade",
        text: "Jest, Testing Library, Playwright, testes de integração e revisão de código.",
      },
      {
        name: "Cloud e DevOps",
        text: "AWS, Docker, GitHub Actions, integração e entrega contínuas.",
      },
      {
        name: "Ferramentas e métodos",
        text: "Git, Figma, Jira, Scrum e Kanban.",
      },
    ],
    jobs: [
      {
        role: "Desenvolvedora Full Stack",
        company: "Vértice Logística",
        start: "2023-08",
        current: true,
        mode: "Remoto",
        text: "- Desenvolvi o painel de acompanhamento de entregas em React e TypeScript, com atualização em tempo real e filtros por região, transportadora e prazo.\n- Implementei serviços em Node.js para consolidar os eventos de rastreamento recebidos de doze transportadoras com formatos de dados diferentes.\n- Criei uma fila de reprocessamento para entregas com falha de sincronização e alertas para a equipe de operações.\n- Trabalhei com designers na criação de uma biblioteca de componentes acessíveis, documentando padrões de uso e navegação por teclado.",
        results:
          "- Reduzi o tempo médio de consulta das rotas de 3,2 para 1,1 segundo ao revisar os índices do PostgreSQL e introduzir cache com Redis.\n- Ampliei a cobertura de testes dos fluxos críticos de entrega com Playwright e integrei a suíte ao processo de publicação no GitHub Actions.",
      },
      {
        role: "Desenvolvedora Web",
        company: "Pátio Digital",
        start: "2021-06",
        end: "2023-07",
        mode: "Híbrido",
        location: "São Paulo",
        text: "- Construí telas de catálogo, carrinho e pagamento para uma plataforma de comércio eletrônico usada por pequenos varejistas.\n- Integrei APIs de cálculo de frete, estoque e pagamentos, com validação de entradas e mensagens de erro específicas para cada etapa.\n- Criei testes de integração para prevenir regressões nos pedidos e nos cálculos de descontos.\n- Participei de entrevistas com lojistas e acompanhei a adoção das funcionalidades após cada lançamento.",
        results:
          "- Reduzi o tamanho inicial da aplicação em 32% com carregamento sob demanda e revisão de dependências.",
      },
      {
        role: "Estagiária em Desenvolvimento",
        company: "Oficina de Dados",
        start: "2020-02",
        end: "2021-05",
        mode: "Presencial",
        text: "- Automatizei a consolidação de relatórios semanais com Python e SQL, substituindo a conferência manual de planilhas.\n- Implementei formulários responsivos e corrigi problemas de acessibilidade nas telas de cadastro.\n- Documentei os procedimentos de instalação e os contratos da API para facilitar a integração de novos integrantes da equipe.",
      },
    ],
    projects: [
      {
        name: "Rota Clara | Planejamento de entregas",
        date: "2025-06",
        text: "Aplicação para organizar pedidos por região e janela de entrega. O painel permite importar uma planilha, revisar endereços incompletos e distribuir os pedidos entre os motoristas disponíveis.",
        stack: "React, TypeScript, Node.js e PostgreSQL.",
        results:
          "Em um piloto com quatro equipes, o tempo de preparação das rotas caiu de 45 para 18 minutos.",
        github: "github.com/marina-exemplo/rota-clara",
        demo: "rotaclara.example.com",
      },
      {
        name: "Estante Aberta | Biblioteca comunitária",
        date: "2024-03",
        text: "Sistema de empréstimo de livros para bibliotecas de bairro. Desenvolvi a busca por título e autor, a fila de reservas e o histórico de circulação de cada exemplar. O catálogo funciona mesmo em conexões instáveis.",
        stack: "JavaScript, Python, FastAPI e SQLite.",
        results:
          "Migrei 1.200 registros de planilhas para um catálogo com busca e validação de duplicatas.",
        github: "github.com/marina-exemplo/estante-aberta",
      },
      {
        name: "Farol | Monitoramento de serviços",
        date: "2023-09",
        text: "Ferramenta de monitoramento que verifica a disponibilidade de APIs e apresenta o histórico de incidentes. Configurei verificações periódicas, tentativas automáticas e agrupamento de alertas por serviço.",
        stack: "Node.js, Redis, Docker e Grafana.",
        results:
          "A equipe passou a identificar interrupções em menos de dois minutos durante os testes de carga.",
      },
    ],
    education: [
      {
        school: "Instituto Paulista de Tecnologia",
        degree: "Pós-graduação",
        course: "Arquitetura de Software",
        status: "Em andamento",
        start: "2025-03",
        expected: "2026-12",
      },
      {
        school: "Universidade do Vale Central",
        degree: "Bacharelado",
        course: "Ciência da Computação",
        status: "Concluído",
        start: "2017-02",
        end: "2020-12",
      },
    ],
    courses: [
      {
        name: "AWS Certified Cloud Practitioner",
        school: "Amazon Web Services",
        year: "2025",
        url: "https://example.com/credencial",
      },
      {
        name: "Arquitetura de aplicações web",
        school: "Escola de Tecnologia",
        hours: "48",
        year: "2025",
      },
      {
        name: "Acessibilidade na Web",
        school: "W3C",
        hours: "20",
        year: "2024",
      },
      {
        name: "Testes automatizados com Playwright",
        school: "Laboratório Web",
        hours: "32",
        year: "2024",
      },
      {
        name: "Modelagem de bancos de dados",
        school: "Escola de Tecnologia",
        hours: "40",
        year: "2023",
      },
    ],
    languages: [
      { name: "Português", level: "Nativo" },
      {
        name: "Inglês",
        level: "Avançado",
        text: "Reuniões técnicas e escrita de documentação.",
      },
      { name: "Espanhol", level: "Intermediário" },
    ],
  });
}
