#!/usr/bin/env node
// Aula 15: promove (ou rebaixa) um administrador. Não existe ROTA para isso, de
// propósito: uma rota "virar administrador" precisaria de alguém que já é
// administrador para chamá-la (e o primeiro, de onde viria?), e seria o alvo mais
// valioso da API inteira. Quem promove é quem tem acesso ao servidor e ao banco,
// rodando este script no terminal.
//
// Uso (na raiz do projeto da API):
//   node scripts/setAdmin.js <username>       -> promove
//   node scripts/setAdmin.js <username> off   -> rebaixa
//
// Não precisa de novo login: o isAuthenticated lê o isAdmin do banco a cada
// requisição, então o token que a pessoa já tem passa a valer (ou deixa de valer)
// para o painel na próxima chamada.

// O .env da RAIZ do projeto (o mesmo da API), qualquer que seja a pasta de onde o
// script for chamado. Precisa vir antes do require do database.js.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });

const sequelize = require('../config/database');
const User = require('../modules/user/userModel');

async function main() {
    const username = process.argv[2];
    const makeAdmin = process.argv[3] !== 'off';

    if (!username) {
        console.error('Uso: node scripts/setAdmin.js <username> [off]');
        process.exitCode = 1;
        return;
    }

    try {
        const user = await User.findOne({ where: { username }, attributes: ['id', 'username', 'isAdmin'] });

        if (!user) {
            console.error(`Usuário "${username}" não encontrado.`);
            process.exitCode = 1;
            return;
        }

        if (user.isAdmin === makeAdmin) {
            console.log(`@${user.username} (id ${user.id}) já ${makeAdmin ? 'é' : 'não é'} administrador. Nada mudou.`);
            return;
        }

        await user.update({ isAdmin: makeAdmin });
        console.log(`@${user.username} (id ${user.id}) ${makeAdmin ? 'agora é administrador' : 'deixou de ser administrador'}.`);
    } finally {
        // Sem o close, a conexão aberta com o MySQL mantém o processo vivo e o
        // terminal fica "pendurado" depois da mensagem.
        await sequelize.close();
    }
}

main().catch((err) => {
    console.error('Erro ao alterar o administrador:', err.message);
    process.exitCode = 1;
});
