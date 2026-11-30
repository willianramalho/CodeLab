module.exports = {
    VALIDATION: {
        USERNAME_MIN: 3,
        USERNAME_MAX: 20,
        PASSWORD_MIN: 6,
        BIO_MAX: 255,
        TITLE_MAX: 100,
        DESCRIPTION_MAX: 500,
        COMMENT_MAX: 500,
        // Aula 13: coleções pessoais de Desafios.
        COLLECTION_TITLE_MIN: 3,
        COLLECTION_TITLE_MAX: 100,
        COLLECTION_DESCRIPTION_MAX: 500
    },
    // Issue #4: teto de desafios por coleção. Quem já tem o limite recusa o próximo
    // desafio novo; repetir um desafio que já está na coleção não é erro.
    COLLECTION: {
        MAX_CHALLENGES: 50
    },
    // Aula 13: busca global (GET /api/search). MIN_LENGTH evita consultar o banco
    // com 1 letra (devolveria quase tudo); MAX_LENGTH corta textos enormes antes do
    // LIKE; LIMIT é o teto de cada lista (desafios e pessoas).
    SEARCH: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 100,
        LIMIT: 10
    },
    // Aula 12: paginação dos feeds (geral e de quem eu sigo). Antes, cada controller
    // tinha o seu "|| 10" / "|| 12" / ", 50" solto; agora existe um lugar só.
    // MAX_LIMIT é o teto: sem ele, ?limit=100000 pediria a tabela inteira ao banco.
    PAGINATION: {
        DEFAULT_PAGE: 1,
        DEFAULT_LIMIT: 12,
        MAX_LIMIT: 50
    },
    // Regras de upload do arquivo de código-fonte do Desafio (Aula 07).
    UPLOAD: {
        CHALLENGE_MAX_SIZE: 2 * 1024 * 1024, // 2MB
        CHALLENGE_EXTENSIONS: ['.js', '.ts', '.py', '.java', '.c', '.cpp', '.cs', '.go', '.rb', '.php', '.txt']
    },
    // Aula 14: os três tipos de notificação, um por gatilho (curtir, comentar,
    // seguir). Objeto com nomes (NOTIFICATION.TYPES.LIKE) para o código não espalhar
    // a string 'like' solta; o ENUM da coluna usa Object.values(TYPES).
    NOTIFICATION: {
        TYPES: {
            LIKE: 'like',
            COMMENT: 'comment',
            FOLLOW: 'follow'
        }
    },
    // Aula 14: os cinco motivos de denúncia, FIXOS para todos os projetos (a Aula 15
    // lê as denúncias com esta mesma lista). O banco guarda a CHAVE; o rótulo em
    // português ("Spam ou golpes") é só da tela. Array, porque é usado direto no
    // ENUM(...REPORT.REASONS) e no isIn(REPORT.REASONS) do validator.
    REPORT: {
        REASONS: ['inappropriate_content', 'harassment', 'spam', 'copyright', 'other'],
        // Aula 15: a situação da denúncia no painel. Objeto com nomes (como em
        // NOTIFICATION.TYPES): o código escreve REPORT.STATUS.PENDING, nunca a string
        // solta; a coluna usa ENUM(...Object.values(REPORT.STATUS)).
        STATUS: {
            PENDING: 'pending',
            REVIEWED: 'reviewed'
        }
    },
    // Aula 15: painel de administração. REPORT_FILTERS são os valores aceitos em
    // GET /api/admin/reports?status=: as duas situações e 'all' (sem filtro).
    ADMIN: {
        REPORT_FILTERS: ['pending', 'reviewed', 'all']
    },
    // Aula 15: mensagens repetidas em mais de um arquivo. ACCOUNT_BLOCKED sai do
    // login (403) e do isAuthenticated (401): o MESMO texto nos dois lugares.
    MESSAGES: {
        ACCOUNT_BLOCKED: 'Sua conta foi bloqueada. Entre em contato com a administração.',
        ADMIN_ONLY: 'Acesso restrito a administradores.'
    }
};
