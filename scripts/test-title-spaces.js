#!/usr/bin/env node
// Atividade 10 - Bloco 10.9: campos obrigatórios só com espaços devem dar 400.
//
// Por que um script e não curl? O `curl -F "title=     "` apara os espaços antes
// de enviar, então o servidor nunca receberia o valor de verdade. O FormData
// nativo do Node (18+) envia os espaços exatamente como estão.
//
// Uso:
//   EMAIL=voce@exemplo.com PASSWORD=suasenha node scripts/test-title-spaces.js
//   (opcional) API_URL=http://localhost:3001/api   -> padrão http://localhost:3000/api
//   (opcional) TEST_REGISTER=1                     -> também testa POST /register
//
// Checks:
//   1. POST /challenges com title "     " (+ arquivo .js pequeno)   -> esperado 400
//   2. PUT /profile/me com fullName "     "                         -> esperado 400
//      (este é o que prova a correção do .trim() antes do .notEmpty() em
//       userValidator.js; o validador do título já aparava primeiro)
//   3. (TEST_REGISTER=1) POST /register com username "   "           -> esperado 400

const API_URL = (process.env.API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
const { EMAIL, PASSWORD } = process.env;

if (!EMAIL || !PASSWORD) {
    console.error('Informe as credenciais por variável de ambiente:');
    console.error('  EMAIL=voce@exemplo.com PASSWORD=suasenha node scripts/test-title-spaces.js');
    process.exit(2);
}

async function request(method, path, { token, body, headers } = {}) {
    const res = await fetch(`${API_URL}${path}`, {
        method,
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
        body
    });
    const text = await res.text();
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        parsed = text;
    }
    return { status: res.status, body: parsed };
}

function report(name, expected, result) {
    const ok = result.status === expected;
    console.log(`\n[${ok ? 'OK' : 'FALHOU'}] ${name}`);
    console.log(`  status: ${result.status} (esperado ${expected})`);
    console.log('  corpo:  ' + JSON.stringify(result.body));
    return ok;
}

(async () => {
    console.log(`API: ${API_URL}`);

    const login = await request('POST', '/login', {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: EMAIL, password: PASSWORD })
    });
    const token = login.body && login.body.data && login.body.data.token;
    if (!token) {
        console.error('Login falhou:', login.status, JSON.stringify(login.body));
        process.exit(1);
    }

    const results = [];

    // 1) Título só com espaços no upload multipart.
    const form = new FormData();
    form.append('title', '     ');
    form.append('description', 'teste do script do bloco 10.9');
    form.append('sourceCode', new Blob(['console.log("oi");\n'], { type: 'text/javascript' }), 'teste.js');
    results.push(report('1) POST /challenges com title "     "', 400, await request('POST', '/challenges', { token, body: form })));

    // 2) fullName só com espaços no PUT /profile/me.
    const me = await request('GET', '/profile/me', { token });
    const original = me.body && me.body.data ? me.body.data : {};
    const profileForm = new FormData();
    profileForm.append('fullName', '     ');
    profileForm.append('bio', original.bio || '');
    const profileResult = await request('PUT', '/profile/me', { token, body: profileForm });
    results.push(report('2) PUT /profile/me com fullName "     "', 400, profileResult));

    if (profileResult.status === 200) {
        // Regressão: o servidor aceitou e gravou vazio. Restaura o perfil original.
        const restore = new FormData();
        restore.append('fullName', original.fullName || '');
        restore.append('bio', original.bio || '');
        await request('PUT', '/profile/me', { token, body: restore });
        console.log('  (perfil original restaurado)');
    }

    // 3) username só com espaços no cadastro (opt-in: um 201 criaria um usuário).
    if (process.env.TEST_REGISTER === '1') {
        const stamp = Date.now();
        const registerResult = await request('POST', '/register', {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: '   ',
                email: `trim-${stamp}@example.test`,
                password: 'senha123',
                confirmPassword: 'senha123',
                fullName: 'Teste Trim'
            })
        });
        results.push(report('3) POST /register com username "   "', 400, registerResult));
    }

    const failed = results.filter((ok) => !ok).length;
    console.log(`\n${results.length - failed}/${results.length} checks passaram.`);
    process.exit(failed ? 1 : 0);
})().catch((err) => {
    console.error('Erro inesperado:', err);
    process.exit(1);
});
