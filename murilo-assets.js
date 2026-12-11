// Preencha com caminhos relativos à raiz (veja os nomes sugeridos no README).
// Entradas vazias usam as ilustrações provisórias ou o personagem modular.
const local = name => `assets/images/murilo/${name}`;

export const images = {
  pais: '',
  'vovo-lu': local('Murilo e vó.jpeg'),
  'tio-lucas': local('Murilo - Com mãe e Lucas.jpg'),
  'tia-le': local('Murilo e Leticia.jpg'),
  'tia-rafa': '', 'tio-genilson': '', 'prima-cecilia': '',
  escola: local('Murilo escola.jpeg'),
  terapias: '', 'dormir-na-escola': '', aniversario: '',
  fazendeiro: '', vaca: '', pato: '', galinha: '',
  'galinha-pintadinha': local('galinha pintadinha.png'),
  'talking-tom': local('talking-tom-and-friends.png'),
  outfit7: local('outfit7.svg'),
  violao: '', calendario: '', presentes: '', 'livro-2026': '', 'livro-2027': '',
};

export const gifs = { adivinhe: '', 'novo-capitulo': '' };
export const audio = { fazenda: '', vaca: '', pato: '', galinha: '', pop: '', plop: '' };
export const narration = { /* 'era-uma-vez': 'assets/audio/murilo/era-uma-vez.m4a' */ };

export const motion = { guessDelay: 2400, expressionInterval: 1800 };
