-- Links de "esqueci minha senha". Guardamos só o hash (SHA-256) do token que vai no e-mail:
-- quem ler o banco não consegue montar um link válido.
CREATE TABLE token_redefinicao_senha (
    token_id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    criado_em TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    expira_em TIMESTAMP(6) WITH TIME ZONE NOT NULL,
    usado_em TIMESTAMP(6) WITH TIME ZONE,
    CONSTRAINT uk_token_redefinicao_senha_hash UNIQUE (token_hash),
    CONSTRAINT fk_token_redefinicao_senha_usuario FOREIGN KEY (user_id) REFERENCES usuario (user_id) ON DELETE CASCADE
);
