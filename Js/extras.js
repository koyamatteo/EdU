// Extras - Convenções //

// Cada objeto alimenta o catálogo, a prévia do card e o perfil.
// Id permanece fixo. Slug é único e faz parte da URL.
// null indica dado desconhecido. [] é uma lista sem itens para exibir.
// Um campo em branco não confirma que a atividade deixou de existir.
// As tags Areas continuam sendo textos. Roles aceita informações por função.

// Modelos de itens opcionais - copie o objeto para a lista correspondente //
// Events precisa de Name e Date. Sections precisa de Title e de Text ou URL.
// Uma função precisa de Name. Todos os demais campos da função são opcionais.

/*
Events: [
    {
        Name: "",
        Date: null,
        Time: null,
        Location: null,
        Description: null,
        URL: null
    }
],
Sections: [
    {
        Title: "",
        Text: null,
        Label: null,
        URL: null
    }
],
Roles: [
    {
        Name: "",
        Icon: null,
        Task: null,
        Description: null,
        Skills: null,
        Tools: null,
        Training: null,
        Workload: null,
        Requirements: null,
        Project: null
    }
]
*/

// Extras - Registros //

export const Extras = [
    // AntenadoHz //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "EXT-006",
        Slug: "antenadohz",
        Name: "AntenadoHz",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Divulgação científica",
        Description: "Projeto dedicado à divulgação científica dentro e fora da Unicamp, por meio de entrevistas com profissionais, divulgação de eventos e atuação conjunta com outras Extras.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/antenadohz/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Projeto de divulgação",
        CategoryFilter: "Expressão",
        Institute: ["FEEC"],
        Interests: ["Arte", "Exatas", "Engenharia"],

        // Opcionais - Identidade e resumo //

        Logo: "antenadohz.png",
        Banner: null,
        Members: 31,
        Founded: 2025,

        // Opcionais - Como participar //

        Participation: {
            Text: "O processo seletivo ocorre normalmente duas vezes ao ano, entre fevereiro e abril e entre agosto e outubro. A seleção consiste em um questionário inicial, uma dinâmica em grupo e uma entrevista. As inscrições são divulgadas pelo Instagram.",
            Label: "Acompanhar o PS",
            URL: "https://www.instagram.com/antenadohz/"
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: "Estudantes de todos os cursos",
            Workload: "2 a 4 horas por semana",
            Meetings: "Quartas e quintas alternadas, às 12h45",
            Location: "Geralmente na FEEC"
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [
            {
                Name: "SintonizeIC",
                Date: "2027-06-19",
                Time: null,
                Location: "Unicamp",
                Description: "Evento público dedicado à iniciação científica, aproximando estudantes da pesquisa desenvolvida na universidade e das oportunidades de participação na comunidade acadêmica.",
                URL: null
            },
            {
                Name: "ArraianadoHz",
                Date: "2027-07-10",
                Time: null,
                Location: null,
                Description: "Evento interno de integração e confraternização dos membros após o encerramento do primeiro semestre.",
                URL: null
            },
            {
                Name: "NatalinoHz",
                Date: "2027-12-18",
                Time: null,
                Location: null,
                Description: "Confraternização interna de encerramento do ano, voltada à integração dos membros e à celebração das atividades desenvolvidas.",
                URL: null
            }
        ],
        Sections: [
            {
                Title: "Projetos e produções",
                Text: "O AntenadoHz desenvolve entrevistas com pesquisadores e profissionais, conteúdos audiovisuais de divulgação científica e materiais informativos sobre pesquisas e oportunidades acadêmicas.",
                Label: "Conheça nossas produções",
                URL: "https://www.instagram.com/antenadohz/"
            },
            {
                Title: "Eventos e cobertura acadêmica",
                Text: "Além da realização do SintonizeIC, o projeto acompanha e divulga eventos da comunidade acadêmica, aproximando estudantes das atividades científicas desenvolvidas na Unicamp.",
                Label: null,
                URL: null
            },
            {
                Title: "Organização e liderança",
                Text: "O projeto está organizado em três áreas principais: Marketing, Ondas e Estação. A liderança geral acompanha o planejamento estratégico, a comunicação entre as áreas e o desenvolvimento das iniciativas.",
                Label: null,
                URL: null
            },
            {
                Title: "Integração dos membros",
                Text: "O AntenadoHz promove atividades internas de convivência e integração, incluindo o ArraianadoHz e o NatalinoHz, realizados normalmente após o encerramento de cada semestre.",
                Label: null,
                URL: null
            }
        ],
        VerifiedAt: "2026-12-29",
        CorrectionURL: "https://www.instagram.com/antenadohz/",

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Divulgação científica", "Entrevistas", "Audiovisual", "Design", "Networking"],
        Roles: [
            {
                Name: "Marketing",
                Icon: "Megaphone",
                Task: "Identidade visual, design e comunicação.",
                Description: "Responsável pela identidade visual do projeto, criação de materiais gráficos, divulgação das produções e planejamento da comunicação nas redes sociais.",
                Skills: "Design gráfico, comunicação visual, marketing e redação",
                Tools: "Canva e Trello",
                Training: "Orientação sobre identidade visual, composição e produção de materiais gráficos",
                Workload: "2 a 4 horas por semana",
                Requirements: "Interesse em comunicação e disposição para aprender",
                Project: "Capas de entrevistas, carrosséis e identidade visual de eventos"
            },
            {
                Name: "Ondas",
                Icon: "PenLine",
                Task: "Pesquisa, elaboração de pautas e entrevistas.",
                Description: "Responsável pelo desenvolvimento de pautas, investigação de temas científicos, contato com profissionais e realização de entrevistas, buscando tornar conhecimentos especializados acessíveis ao público.",
                Skills: "Pesquisa, comunicação científica, expressão oral e elaboração de roteiros",
                Tools: "Trello, documentos compartilhados e equipamentos de gravação",
                Training: "Preparação de pautas e acompanhamento de entrevistas",
                Workload: "2 a 4 horas por semana",
                Requirements: "Curiosidade científica e interesse em comunicação",
                Project: "Entrevistas com professores, pesquisadores e profissionais"
            },
            {
                Name: "Estação",
                Icon: "Video",
                Task: "Gravação, produção e edição audiovisual.",
                Description: "Responsável pela transformação das entrevistas e demais produções em conteúdos audiovisuais, participando das etapas de gravação, edição e finalização.",
                Skills: "Edição de vídeo, captação de áudio, narrativa visual e produção audiovisual",
                Tools: "Câmeras, microfones e softwares de edição",
                Training: "Introdução à gravação e edição audiovisual",
                Workload: "2 a 4 horas por semana",
                Requirements: "Interesse em produção audiovisual",
                Project: "Entrevistas, cortes e vídeos de divulgação científica"
            }
        ]
    },

    // Ecocar //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "GR-003",
        Slug: "ecocar",
        Name: "Ecocar",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Eficiência veicular",
        Description: "Equipe estudantil dedicada ao desenvolvimento de veículos de alta eficiência energética, com participação em competições internacionais como a Shell Eco-marathon.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/ecocarunicamp/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Equipe de competição",
        CategoryFilter: "Competição",
        Institute: ["FEM"],
        Interests: ["Engenharia"],

        // Opcionais - Identidade e resumo //

        Logo: "Ecocar.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Engenharia", "Eficiência", "Mecânica"],
        Roles: []
    },

    // Quanta Jr //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "EJ-013",
        Slug: "quanta-jr",
        Name: "Quanta Jr",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Empresa júnior · Dados",
        Description: "Empresa júnior que aplica conhecimentos de física, matemática e computação ao desenvolvimento de soluções de análise de dados e automação para empresas.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/quanta.jr/",
                Featured: true
            },
            {
                Name: "Site oficial",
                Type: "Website",
                URL: "https://www.quanta.org.br/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Empresa júnior",
        CategoryFilter: "Carreira",
        Institute: ["IFGW", "IMECC"],
        Interests: ["Exatas", "Engenharia"],

        // Opcionais - Identidade e resumo //

        Logo: "QuantaJr.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Dados", "Machine Learning", "Automação"],
        Roles: []
    },

    // Liga Acadêmica de Neurologia e Neurocirurgia //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "LIG-017",
        Slug: "liga-neurologia",
        Name: "Liga Acadêmica de Neurologia e Neurocirurgia",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Liga acadêmica",
        Description: "Liga acadêmica voltada ao aprofundamento dos conhecimentos sobre o sistema nervoso, promovendo atividades de ensino, extensão e vivência clínica.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/liganeuro_unicamp/",
                Featured: true
            },
            {
                Name: "Página institucional",
                Type: "Website",
                URL: "https://portal.fcm.unicamp.br/ligas-academicas/liga-academica-de-neurologia-e-neurocirurgia/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Liga acadêmica",
        CategoryFilter: "Estudo",
        Institute: ["FCM"],
        Interests: ["Saúde"],

        // Opcionais - Identidade e resumo //

        Logo: "NeurologiaUnicamp.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Neurologia", "Neurocirurgia", "Neurociências"],
        Roles: []
    },

    // GAMUX //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "GR-035",
        Slug: "gamux",
        Name: "GAMUX",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Desenvolvimento de jogos",
        Description: "Grupo dedicado à criação e pesquisa de jogos, promovendo o aprendizado colaborativo por meio de projetos e maratonas de desenvolvimento.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/gamux.unicamp/",
                Featured: true
            },
            {
                Name: "Itch.io",
                Type: "Website",
                URL: "https://gamux.itch.io/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Grupo de desenvolvimento",
        CategoryFilter: "Expressão",
        Institute: ["IC"],
        Interests: ["Arte", "Engenharia"],

        // Opcionais - Identidade e resumo //

        Logo: "gamux.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Programação", "Design", "Arte", "Game Jams"],
        Roles: []
    },

    // 2TONS //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "EJ-008",
        Slug: "2tons",
        Name: "2TONS",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Empresa júnior · Comunicação",
        Description: "Empresa júnior de Midialogia que desenvolve soluções criativas de comunicação visual e produção audiovisual.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/ej.2tons/",
                Featured: true
            },
            {
                Name: "Site oficial",
                Type: "Website",
                URL: "https://2tons.net/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Empresa júnior",
        CategoryFilter: "Carreira",
        Institute: ["IA"],
        Interests: ["Arte"],

        // Opcionais - Identidade e resumo //

        Logo: "2tons.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Design", "Audiovisual", "Fotografia", "Eventos"],
        Roles: []
    },

    // Arrebol //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "EXT-004",
        Slug: "arrebol",
        Name: "Arrebol",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Extensão em saúde",
        Description: "Projeto de extensão voltado à promoção da saúde e ao desenvolvimento de crianças e adolescentes por meio de atividades esportivas e educativas.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/arrebolprojeto/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Projeto de extensão",
        CategoryFilter: "Impacto",
        Institute: ["FCM"],
        Interests: ["Saúde", "Esportes", "Educação", "Sociedade"],

        // Opcionais - Identidade e resumo //

        Logo: "arrebol.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Saúde", "Esporte", "Prevenção", "Impacto social"],
        Roles: []
    },

    // Liga das Ciências Naturais //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "ATL-019",
        Slug: "lcn",
        Name: "Liga das Ciências Naturais",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Liga esportiva",
        Description: "Organização esportiva que reúne estudantes de Física, Química, Biologia e Farmácia, promovendo a integração universitária por meio do esporte e de eventos.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/lcn.unicamp/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Liga esportiva",
        CategoryFilter: "Competição",
        Institute: ["IB", "FCF", "IQ", "IFGW"],
        Interests: ["Esportes"],

        // Opcionais - Identidade e resumo //

        Logo: "lcn.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Esporte", "Competições", "Eventos", "Integração"],
        Roles: []
    },

    // Phoenix //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "GR-008",
        Slug: "phoenix",
        Name: "Phoenix",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Robótica competitiva",
        Description: "Equipe interdisciplinar dedicada ao desenvolvimento de robôs competitivos e à formação técnica de estudantes através de projetos de engenharia.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/phoenixunicamp/",
                Featured: true
            },
            {
                Name: "Site oficial",
                Type: "Website",
                URL: "https://www.phoenixunicamp.com/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Equipe de competição",
        CategoryFilter: "Competição",
        Institute: ["FEM", "FEEC"],
        Interests: ["Engenharia"],

        // Opcionais - Identidade e resumo //

        Logo: "phoenix.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Robótica", "Eletrônica", "Programação", "Competições"],
        Roles: []
    },

    // Liga de Pediatria e Cirurgia Pediátrica //

    {
        // Obrigatórios - Identificação e funcionamento //

        Id: "LIG-001",
        Slug: "liga-pediatria",
        Name: "Liga de Pediatria e Cirurgia Pediátrica",

        // Obrigatórios - Conteúdo para publicação //

        Category: "Liga acadêmica",
        Description: "Liga acadêmica dedicada ao aprofundamento dos conhecimentos em pediatria e cirurgia pediátrica, incentivando a formação multidisciplinar no cuidado à criança e ao adolescente.",
        Contacts: [
            {
                Name: "Instagram",
                Type: "Instagram",
                URL: "https://www.instagram.com/ligapediatriaunicamp/",
                Featured: true
            }
        ],

        // Catálogo - Classificação e filtros //

        Type: "Liga acadêmica",
        CategoryFilter: "Estudo",
        Institute: ["FCM"],
        Interests: ["Saúde"],

        // Opcionais - Identidade e resumo //

        Logo: "ligapediatria.png",
        Banner: null,
        Members: null,
        Founded: null,

        // Opcionais - Como participar //

        Participation: {
            Text: null,
            Label: null,
            URL: null
        },
        Selection: {
            Start: null,
            End: null,
            Description: null,
            URL: null
        },
        Routine: {
            Audience: null,
            Workload: null,
            Meetings: null,
            Location: null
        },

        // Opcionais - Agenda, projeto e revisão //

        Events: [],
        Sections: [],
        VerifiedAt: null,
        CorrectionURL: null,

        // Opcionais - Tags e detalhes de cada área //

        Areas: ["Pediatria", "Cirurgia", "Educação", "Saúde infantil"],
        Roles: []
    }
];
