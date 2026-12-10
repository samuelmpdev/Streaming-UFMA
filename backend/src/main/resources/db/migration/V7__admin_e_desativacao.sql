-- papel do usuario: USER (padrao) ou ADMIN. Admin e promovido direto no banco.
ALTER TABLE usuario ADD COLUMN papel VARCHAR(20) NOT NULL DEFAULT 'USER';

-- true quando o admin desativou a midia: a sincronizacao com o UIRA nao reativa
ALTER TABLE midia ADD COLUMN desativada_pelo_admin BOOLEAN NOT NULL DEFAULT FALSE;
