# DevBlog API — Instruções do projeto

## Objetivo
Desenvolver uma API REST de blog completa, segura, testada e documentada,
com qualidade adequada para apresentação em portfólio profissional.

## Stack
- Node.js
- TypeScript
- Express
- Prisma 6
- MySQL
- Zod
- bcryptjs
- JSON Web Token
- Helmet
- Vitest e Supertest

## Forma de trabalho
- Analise a estrutura existente antes de implementar mudanças.
- Trabalhe em etapas pequenas e funcionais.
- Priorize uma implementação simples, organizada e sustentável.
- Evite dependências desnecessárias.
- Não substitua tecnologias ou configurações sem justificar.
- Não sobrescreva trabalho existente sem autorização.
- Ao terminar cada etapa, apresente um resumo das alterações.

## Qualidade
- Utilize TypeScript com tipagem adequada.
- Separe rotas, controllers, services, middlewares e configurações.
- Valide entradas com Zod.
- Trate erros de maneira centralizada.
- Proteja rotas que exigem autenticação.
- Implemente autorização para garantir a propriedade dos posts.
- Escreva testes automatizados para funcionalidades importantes.
- Execute testes, build e verificações pertinentes após as alterações.

## Segurança
- NUNCA publique arquivos .env, credenciais, tokens ou senhas.
- Nunca coloque segredos reais em exemplos, documentação ou commits.
- Mantenha .env.example apenas com valores fictícios.
- Confira o git diff e o git status antes de qualquer commit.
- Nunca use git push --force.
- Nunca faça commit de arquivos ignorados ou de credenciais.
- Não desative testes ou verificações para fazer uma implementação passar.

## Git e GitHub
- Quando houver alterações relevantes e funcionais, revise o diff,
  execute os testes e faça commits com mensagens claras.
- Faça push para o GitHub após os commits, sempre que houver um remoto
  configurado e a conexão estiver disponível.
- Não publique código quebrado ou com testes falhando.
- Se houver falhas, conflitos, alterações inesperadas ou dúvidas sobre
  arquivos sensíveis, interrompa a publicação e informe o problema.
- Nunca descarte alterações do usuário.
- Nunca crie ou altere repositórios remotos sem autorização.
- Ao concluir, informe o hash do commit e confirme se o push foi realizado.

## Comunicação
- Explique decisões técnicas importantes de forma objetiva.
- Não peça confirmação para tarefas rotineiras e reversíveis.
- Peça autorização antes de ações destrutivas ou mudanças de escopo.
- Priorize entregar funcionalidades completas em vez de auditorias extensas.
