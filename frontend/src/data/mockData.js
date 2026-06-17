export const MOCK_USER = {
  id: "demo-user",
  full_name: "Maria Silva",
  email: "maria@email.com",
  avatar_url: "/assets/avatars/maria.jpg",
  city: "Restinga Sêca, RS",
  role: "adopter",
  points: 280,
};

export const ONGS = [
  {
    id: "ong-focinhos",
    name: "Focinhos de Restinga Sêca",
    slug: "focinhos-de-restinga",
    city: "Restinga Sêca",
    state: "RS",
    image_url: "/assets/ongs/focinhos.jpg",
    rescued_count: 248,
    pix_key: "focinhos@exemplo.org",
    whatsapp: "559999999999",
    description:
      "Resgate e cuidado de animais abandonados na região central do RS.",
    history:
      "A Focinhos de Restinga Sêca atua no acolhimento temporário, recuperação e encaminhamento responsável de animais resgatados.",
    theme_color: "#F2D965",
  },
  {
    id: "ong-aujude",
    name: "AUJUDE",
    slug: "aujude",
    city: "Santa Maria",
    state: "RS",
    image_url: "/assets/ongs/aujude.jpg",
    rescued_count: 412,
    pix_key: "aujude@exemplo.org",
    whatsapp: "559999999998",
    description:
      "Associação de proteção animal com foco em cães e gatos em situação de risco.",
    history:
      "A AUJUDE organiza lares temporários, campanhas de arrecadação e adoções responsáveis para reduzir a superlotação.",
    theme_color: "#929FC1",
  },
];

export const PETS = [
  {
    id: "thor",
    name: "Thor",
    slug: "thor",
    species: "Cachorro",
    breed: "Golden Retriever",
    gender: "Macho",
    age_years: 2,
    age_label: "2 anos",
    size: "Grande",
    city: "Porto Alegre",
    state: "RS",
    image_url: "/assets/pets/thor.jpg",
    video_url: "",
    status: "available",
    status_label: "Adulto",
    is_featured: true,
    is_urgent: false,
    ong_id: "ong-focinhos",
    ong_name: "Focinhos de Restinga Sêca",
    vaccinated: true,
    neutered: true,
    description:
      "Thor é um Golden Retriever super carinhoso e brincalhão que adora crianças e outros animais. Ele foi resgatado de um abrigo em Porto Alegre e está pronto para encontrar sua família definitiva.",
    history:
      "Ele conhece comandos básicos como senta, deita e pata. Adora passear e brincar de buscar a bolinha no parque.",
    tags: ["Brincalhão", "Dócil", "Ama crianças", "Vacinado", "Vermifugado"],
  },
  {
    id: "luna",
    name: "Luna",
    slug: "luna",
    species: "Gato",
    breed: "Gato Siamês",
    gender: "Fêmea",
    age_years: 1,
    age_label: "1 ano",
    size: "Pequeno",
    city: "Canoas",
    state: "RS",
    image_url: "/assets/pets/luna.jpg",
    video_url: "",
    status: "available",
    status_label: "Filhote",
    is_featured: true,
    is_urgent: false,
    ong_id: "ong-aujude",
    ong_name: "AUJUDE",
    vaccinated: true,
    neutered: false,
    description:
      "Luna é tranquila, curiosa e muito companheira. Procura uma família que tenha carinho e paciência para adaptação.",
    history: "Foi resgatada em Canoas e está em lar temporário até encontrar adoção responsável.",
    tags: ["Calma", "Carinhosa", "Vacinada", "Casa segura"],
  },
  {
    id: "bob",
    name: "Bob",
    slug: "bob",
    species: "Coelho",
    breed: "Coelho doméstico",
    gender: "Macho",
    age_years: 0,
    age_label: "8 meses",
    size: "Pequeno",
    city: "Restinga Sêca",
    state: "RS",
    image_url: "/assets/pets/bob.jpg",
    video_url: "",
    status: "urgent",
    status_label: "Urgente",
    is_featured: true,
    is_urgent: true,
    ong_id: "ong-focinhos",
    ong_name: "Focinhos de Restinga Sêca",
    vaccinated: false,
    neutered: false,
    description:
      "Bob é um coelhinho dócil e curioso. Precisa de um lar seguro e tranquilo.",
    history: "Está em acolhimento emergencial e precisa de adoção ou lar temporário.",
    tags: ["Urgente", "Dócil", "Lar temporário"],
  },
  {
    id: "mel",
    name: "Mel",
    slug: "mel",
    species: "Cachorro",
    breed: "Sem raça definida",
    gender: "Fêmea",
    age_years: 3,
    age_label: "3 anos",
    size: "Médio",
    city: "Santa Maria",
    state: "RS",
    image_url: "/assets/pets/thor.jpg",
    status: "available",
    status_label: "Adulto",
    is_featured: false,
    is_urgent: false,
    ong_id: "ong-aujude",
    ong_name: "AUJUDE",
    vaccinated: true,
    neutered: true,
    description: "Mel é carinhosa, protetora e ideal para uma família que queira companhia.",
    history: "Resgatada após abandono e recuperada pela ONG.",
    tags: ["Companheira", "Castrada", "Vacinada"],
  },
];

export const CATEGORIES = [
  { id: "caes", label: "Cães", emoji: "🐶" },
  { id: "gatos", label: "Gatos", emoji: "🐱" },
  { id: "coelhos", label: "Coelhos", emoji: "🐰" },
  { id: "aves", label: "Aves", emoji: "🦜" },
];

export const FORUM_POSTS = [
  {
    id: "post-1",
    author: "Ana Souza",
    avatar_url: "/assets/avatars/ana-souza.jpg",
    time: "2h atrás",
    category: "Adoção",
    body:
      "Meu cachorro foi adotado 💖 Depois de 3 meses aguardando, o Pipoca finalmente encontrou um lar! Obrigada ao PetConecta por tornar isso possível!",
    image_url: "/assets/pets/thor.jpg",
  },
  {
    id: "post-2",
    author: "Carlos Menezes",
    avatar_url: "/assets/avatars/carlos.jpg",
    time: "5h atrás",
    category: "Dúvida",
    body:
      "Alguém conhece um bom veterinário em Agudo? Minha gata está com problemas digestivos e preciso de uma recomendação confiável.",
    image_url: "",
  },
  {
    id: "post-3",
    author: "Patrícia Lima",
    avatar_url: "/assets/avatars/patricia.jpg",
    time: "1d atrás",
    category: "Dica",
    body:
      "Dica de hoje: escovação dental nos pets é super importante! Eu comecei a escovar os dentes da Mel todo dia e ela já se acostumou.",
    image_url: "/assets/pets/luna.jpg",
  },
];

export const ADOPTION_STEPS = [
  { id: 1, title: "Cadastro", subtitle: "Concluído", done: true },
  { id: 2, title: "Questionário", subtitle: "Concluído", done: true },
  { id: 3, title: "Entrevista", subtitle: "Concluído", done: true },
  { id: 4, title: "Aprovação", subtitle: "Aguardando aprovação da ONG", active: true },
  { id: 5, title: "Finalização", subtitle: "Pendente" },
];

export const CHAT_MESSAGES = [
  { id: 1, from: "specialist", body: "Olá! Como posso te ajudar hoje? 😊", time: "14:00" },
  { id: 2, from: "me", body: "Qual ração você recomenda para um Golden Retriever de 2 anos?", time: "14:02" },
  { id: 3, from: "specialist", body: "Para a idade dele, recomendamos rações premium de porte grande. Depois podemos avaliar peso, rotina e histórico de saúde para orientar melhor. 🐾", time: "14:03" },
  { id: 4, from: "me", body: "Tem alguma recomendação para ajudar com a pelagem?", time: "14:05" },
  { id: 5, from: "specialist", body: "Escovação regular ajuda muito. Em caso de queda intensa, o ideal é consultar um veterinário parceiro para avaliar pele, alimentação e suplementação. 🌟", time: "14:06" },
];

export const CAMPAIGNS = [
  {
    id: "campanha-inverno",
    title: "Campanha do Lar Quentinho",
    subtitle: "Ajude pets resgatados no período mais frio.",
    goal: "Rações, cobertores e lares temporários",
    active: true,
  },
];

export const PARTNERS = [
  {
    id: "partner-vet-demo",
    name: "Veterinários parceiros",
    partner_type: "veterinary",
    city: "Restinga Sêca",
    state: "RS",
    description: "Espaço para clínicas e profissionais apoiarem consultas, vacinas, castrações e orientação pós-adoção.",
    discount_description: "Benefícios para adotantes, doadores e voluntários através dos pontos PetConecta.",
  },
  {
    id: "partner-loja-demo",
    name: "Lojas e pet shops parceiros",
    partner_type: "petshop",
    city: "Santa Maria",
    state: "RS",
    description: "Parcerias com lojas para divulgar rações, brinquedos e produtos com desconto ou sistema de afiliados para as ONGs.",
    discount_description: "Cupons e campanhas que ajudam as ONGs a gerar receita recorrente.",
  },
];
