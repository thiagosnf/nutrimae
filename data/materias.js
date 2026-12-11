/* Grade do curso. Cada matéria: id (nunca mudar), semestre, nome, descricao e, quando já tiver questões, o arquivo.
   Para ligar uma matéria nova: crie data/<id>.js com as questões e preencha "arquivo". */
window.BANCO=window.BANCO||{};
window.MATERIAS=[
  {id:"gestao-qualidade-seguranca-paciente",semestre:1,nome:"Gestão, Qualidade e Segurança do Paciente",descricao:"Qualidade em saúde, gestão de riscos, metas de segurança do paciente e eventos adversos.",arquivo:"data/gestao-qualidade-seguranca-paciente.js"},
  {id:"pensamento-cientifico",semestre:1,nome:"Pensamento Científico",descricao:"Método científico, tipos de estudo, leitura crítica de artigos e ética em pesquisa.",arquivo:"data/pensamento-cientifico.js"},
  {id:"psicologia-saude",semestre:1,nome:"Psicologia Aplicada à Saúde",descricao:"Aspectos psicológicos do adoecimento, comportamento, comunicação e relação profissional-paciente.",arquivo:"data/psicologia-saude.js"},
  {id:"responsabilidade-social-ambiental",semestre:1,nome:"Responsabilidade Social e Ambiental",descricao:"Sustentabilidade, impactos ambientais, responsabilidade social e ações em saúde coletiva.",arquivo:"data/responsabilidade-social-ambiental.js"},
  {id:"sociedade-brasileira-cidadania",semestre:1,nome:"Sociedade Brasileira e Cidadania",descricao:"Formação da sociedade brasileira, direitos humanos, cidadania e diversidade.",arquivo:"data/sociedade-brasileira-cidadania.js"},

  {id:"morfofuncional-digestorio-endocrino-renal",semestre:2,nome:"Ciências Morfofuncionais dos Sistemas Digestório, Endócrino e Renal",descricao:"Anatomia e fisiologia dos sistemas digestório, endócrino e renal.",arquivo:"data/morfofuncional-digestorio-endocrino-renal.js"},
  {id:"morfofuncional-nervoso-cardiorrespiratorio",semestre:2,nome:"Ciências Morfofuncionais dos Sistemas Nervoso e Cardiorrespiratório",descricao:"Anatomia e fisiologia dos sistemas nervoso, cardiovascular e respiratório.",arquivo:"data/morfofuncional-nervoso-cardiorrespiratorio.js"},
  {id:"morfofuncional-tegumentar-locomotor-reprodutor",semestre:2,nome:"Ciências Morfofuncionais dos Sistemas Tegumentar, Locomotor e Reprodutor",descricao:"Anatomia e fisiologia da pele, do sistema locomotor e do sistema reprodutor.",arquivo:"data/morfofuncional-tegumentar-locomotor-reprodutor.js"},
  {id:"biologia-celular-desenvolvimento",semestre:2,nome:"Introdução à Biologia Celular e do Desenvolvimento",descricao:"Estrutura e função celular, ciclo celular, genética básica e embriologia.",arquivo:"data/biologia-celular-desenvolvimento.js"},
  {id:"saude-publica",semestre:2,nome:"Saúde Pública",descricao:"Sistema Único de Saúde, determinantes sociais, vigilância e atenção primária.",arquivo:"data/saude-publica.js"},

  {id:"bioquimica-saude",semestre:3,nome:"Bioquímica Aplicada à Saúde",descricao:"Metabolismo de carboidratos, lipídios e proteínas, vitaminas e minerais.",arquivo:"data/bioquimica-saude.js"},
  {id:"bromatologia",semestre:3,nome:"Bromatologia",descricao:"Análise de alimentos: umidade, cinzas, proteínas, lipídios, fibras e carboidratos.",arquivo:"data/bromatologia.js"},
  {id:"morfofuncional-imune-hematologico",semestre:3,nome:"Ciências Morfofuncionais dos Sistemas Imune e Hematológico",descricao:"Imunidade, resposta inflamatória, sangue, hemostasia e anemias.",arquivo:"data/morfofuncional-imune-hematologico.js"},
  {id:"nutricao-ciencia-profissao",semestre:3,nome:"Nutrição, Ciência e Profissão",descricao:"História da nutrição, atuação do nutricionista, código de ética e áreas de atuação.",arquivo:"data/nutricao-ciencia-profissao.js"},
  {id:"seguranca-alimentar-nutricional",semestre:3,nome:"Segurança Alimentar e Nutricional",descricao:"Conceitos de SAN, direito humano à alimentação adequada, políticas e programas.",arquivo:"data/seguranca-alimentar-nutricional.js"},

  {id:"composicao-alimentos",semestre:4,nome:"Composição dos Alimentos",descricao:"Tabelas e bancos de composição, nutrientes e fatores que alteram o valor nutricional.",arquivo:"data/composicao-alimentos.js"},
  {id:"higiene-microbiologia-alimentos",semestre:4,nome:"Higiene e Microbiologia dos Alimentos",descricao:"Microrganismos, doenças transmitidas por alimentos, boas práticas e controle sanitário.",arquivo:"data/higiene-microbiologia-alimentos.js"},
  {id:"planejamento-organizacao-uan",semestre:4,nome:"Planejamento e Organização de Unidade de Alimentação e Nutrição",descricao:"Planejamento físico-funcional, cardápios, recursos e fluxos de uma unidade de alimentação.",arquivo:"data/planejamento-organizacao-uan.js"},
  {id:"tecnologia-alimentos",semestre:4,nome:"Tecnologia de Alimentos",descricao:"Processamento e conservação de alimentos de origem animal e vegetal.",arquivo:"data/tecnologia-alimentos.js"},
  {id:"tecnica-dietetica",semestre:4,nome:"Técnica Dietética",descricao:"Pré-preparo e preparo de alimentos, métodos de cocção, fator de correção e rendimento.",arquivo:"data/tecnica-dietetica.js"},

  {id:"avaliacao-nutricional",semestre:5,nome:"Avaliação Nutricional",descricao:"Antropometria, composição corporal, avaliação dietética e avaliação bioquímica.",arquivo:"data/avaliacao-nutricional.js"},
  {id:"avaliacao-nutricional-aplicada",semestre:5,nome:"Avaliação Nutricional Aplicada",descricao:"Aplicação da avaliação nutricional nos ciclos da vida e em casos clínicos.",arquivo:"data/avaliacao-nutricional-aplicada.js"},
  {id:"educacao-alimentar-nutricional",semestre:5,nome:"Educação Alimentar e Nutricional",descricao:"Princípios da EAN, metodologias ativas, comunicação e planejamento de ações.",arquivo:"data/educacao-alimentar-nutricional.js"},
  {id:"epidemiologia-politicas-programas",semestre:5,nome:"Epidemiologia, Políticas e Programas Aplicados à Saúde e Nutrição",descricao:"Indicadores de saúde, delineamentos epidemiológicos e políticas e programas de alimentação e nutrição.",arquivo:"data/epidemiologia-politicas-programas.js"},
  {id:"fisiopatologia-farmacologia",semestre:5,nome:"Fisiopatologia e Farmacologia Aplicada à Nutrição",descricao:"Mecanismos das doenças e farmacologia aplicada, incluindo a interação fármaco-nutriente.",arquivo:"data/fisiopatologia-farmacologia.js"},
  {id:"gastronomia-aplicada",semestre:5,nome:"Gastronomia Aplicada à Nutrição",descricao:"Técnicas culinárias, ficha técnica de preparação e preparações saudáveis.",arquivo:"data/gastronomia-aplicada.js"},

  {id:"avaliacao-controle-regulacao-sus",semestre:6,nome:"Avaliação, Controle e Regulação no SUS",descricao:"Monitoramento, avaliação e auditoria, regulação do acesso e financiamento no SUS.",arquivo:"data/avaliacao-controle-regulacao-sus.js"},
  {id:"gestao-uan",semestre:6,nome:"Gestão de Unidades de Alimentação e Nutrição",descricao:"Gestão de pessoas, custos, qualidade e controle em unidades de alimentação e nutrição.",arquivo:"data/gestao-uan.js"},
  {id:"dietoterapia-idoso",semestre:6,nome:"Nutrição e Dietoterapia do Adulto e do Idoso",descricao:"Dietoterapia nas doenças do adulto e do idoso.",arquivo:"data/dietoterapia-idoso.js"},
  {id:"obstetrica-pediatrica",semestre:6,nome:"Nutrição e Dietoterapia Obstétrica e Pediátrica",descricao:"Gestação, intercorrências, lactação, alimentação infantil, crescimento e dietoterapia pediátrica.",arquivo:"data/obstetrica-pediatrica.js"},
  {id:"terapia-nutricional",semestre:6,nome:"Terapia Nutricional Enteral e Parenteral",descricao:"Triagem, vias de acesso, fórmulas, complicações, legislação e situações clínicas.",arquivo:"data/terapia-nutricional.js"},

  {id:"assistencia-obesidade-cardiovascular-endocrinas",semestre:7,nome:"Assistência Nutricional na Obesidade, Doenças Cardiovasculares e Endócrinas",descricao:"Cuidado nutricional na obesidade, nas doenças cardiovasculares, no diabetes e em outras doenças endócrinas.",arquivo:"data/assistencia-obesidade-cardiovascular-endocrinas.js"},
  {id:"assistencia-neurologicas-imunes",semestre:7,nome:"Assistência Nutricional nas Doenças Neurológicas e Imunes",descricao:"Cuidado nutricional em doenças neurológicas e imunológicas.",arquivo:"data/assistencia-neurologicas-imunes.js"},
  {id:"assistencia-digestorio-anexos",semestre:7,nome:"Assistência Nutricional nas Patologias do Sistema Digestório e Órgãos Anexos",descricao:"Cuidado nutricional em doenças do estômago, intestino, fígado, pâncreas e vias biliares.",arquivo:"data/assistencia-digestorio-anexos.js"},
  {id:"assistencia-gravemente-enfermos",semestre:7,nome:"Assistência Nutricional para Gravemente Enfermos",descricao:"Cuidado nutricional na terapia intensiva: sepse, trauma, queimaduras e insuficiências orgânicas.",arquivo:"data/assistencia-gravemente-enfermos.js"},

  {id:"nutricao-atividade-fisica",semestre:8,nome:"Nutrição em Atividade Física",descricao:"Nutrição, suplementação e hidratação para a atividade física e o esporte.",arquivo:"data/nutricao-atividade-fisica.js"}
];
