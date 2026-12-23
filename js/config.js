/* Tudo o que muda com o tempo fica aqui. Edite, salve e recarregue a página. */
window.DM = {
  whatsapp: "5594984119255",
  telefone: "(94) 98411-9255",
  instagram: "https://www.instagram.com/dm.sonhomeu/",

  // Peças do montador. Para trocar uma foto, substitua o arquivo em /imagens mantendo o nome.
  // PROVISÓRIO: confirmar a lista com a proprietária.
  pecas: [
    { nome: "Caixinhas", foto: "imagens/peca-caixinha.jpg" },
    { nome: "Lembrancinhas", foto: "imagens/peca-lembrancinha.jpg" },
    { nome: "Sacolinhas", foto: "imagens/peca-sacolinha.jpg" },
    { nome: "Topo de bolo", foto: "imagens/peca-topo-de-bolo.jpg" },
    { nome: "Decoração da festa", foto: "imagens/peca-decoracao.jpg" },
    { nome: "Balões para loja", foto: "imagens/peca-loja.jpg", loja: true },
    { nome: "Ainda não sei", mensagem: "ainda não sei, quero ajuda para escolher", indeciso: true }
  ],

  // Dúvidas frequentes. As perguntas com resposta vazia ("") não aparecem uma a uma: os assuntos
  // delas viram uma pergunta só, respondida com "semResposta". Ao preencher, a pergunta aparece sozinha.
  // Só escreva uma condição comercial depois que a proprietária confirmar.
  semResposta: "Isso a gente combina pelo WhatsApp, de acordo com o seu pedido.",
  duvidas: [
    { pergunta: "Como faço um pedido?", resposta: "Escolha as peças no montador, preencha o que já souber e envie pelo WhatsApp. O orçamento é combinado na conversa." },
    { pergunta: "O que dá para personalizar?", resposta: "O nome, a idade e o tema de quem faz a festa. Cores e ideias podem ir no campo de detalhes." },
    { assunto: "a entrega", pergunta: "Como funcionam a entrega e a retirada?", resposta: "" },
    { assunto: "o prazo", pergunta: "Com quanto tempo de antecedência devo pedir?", resposta: "" },
    { assunto: "a quantidade mínima", pergunta: "Existe quantidade mínima?", resposta: "" },
    { assunto: "o pagamento", pergunta: "Quais são as formas de pagamento?", resposta: "" }
  ]
};
