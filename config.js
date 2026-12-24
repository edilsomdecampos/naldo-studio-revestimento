window.SITE = {
  nome: "Naldo Studio de Revestimento",
  nomeCurto: "Naldo",
  subtituloMarca: "Studio de Revestimento",
  instagram: "@joseaivonaldo",
  instagramNome: "joseaivonaldo",
  instagramExibicao: "@joseaivonaldo",
  instagramUrl: "https://www.instagram.com/joseaivonaldo/",
  local: "Bairro São Bento, Sorocaba - SP",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=S%C3%A3o+Bento,+Sorocaba+-+SP",

  whatsapp: {
    numero: "5515988007483",
    exibicao: "+55 15 98800-7483",
    mensagem:
      "Olá, Naldo Studio de Revestimento. Gostaria de conversar sobre um projeto de revestimento.",
  },

  video: {
    src: "./public/video-obra.mp4",
    // Recorte seguro antes do cartão embutido no final do arquivo original (~8.0s),
    // garantindo a revelação limpa da piscina pronta sob a tipografia oficial.
    margemFinalSegundos: 1.55,
    proporcaoMaximaDuracao: 0.815,
    suavizacao: 8.5,
  },

  comparador: {
    cenas: [
      {
        id: "piscina",
        rotulo: "Piscina e fachada",
        antesTempo: 0.25,
        depoisTempo: 7.72,
        legendaAntes: "Estrutura crua",
        legendaDepois: "Revestida e acabada",
      },
      {
        id: "corredor",
        rotulo: "Corredor interno",
        antesTempo: 2.05,
        depoisTempo: 7.05,
        legendaAntes: "Alvenaria sem acabamento",
        legendaDepois: "Porcelanato nivelado",
      },
    ],
  },
};
