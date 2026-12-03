// Como publicar: README, seção "Esqueci minha senha"

const SEGREDO = 'troque-por-uma-senha-longa-e-aleatoria';

function doPost(e) {
  let dados;
  try {
    dados = JSON.parse(e.postData.contents);
  } catch (erro) {
    return responder(false, 'corpo da requisição não é JSON');
  }

  if (SEGREDO.startsWith('troque-por') || dados.segredo !== SEGREDO) {
    return responder(false, 'segredo inválido');
  }
  if (!dados.para || !dados.assunto || !dados.texto) {
    return responder(false, 'faltam campos: para, assunto e texto são obrigatórios');
  }

  MailApp.sendEmail({
    to: dados.para,
    subject: dados.assunto,
    body: dados.texto,
    htmlBody: dados.html || undefined,
    name: dados.nomeRemetente || 'Streaming UFMA',
  });
  return responder(true);
}

function responder(ok, erro) {
  const corpo = ok ? { ok: true } : { ok: false, erro: erro };
  return ContentService.createTextOutput(JSON.stringify(corpo)).setMimeType(ContentService.MimeType.JSON);
}
