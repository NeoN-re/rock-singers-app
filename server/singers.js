const express = require('express');
const { readDB, writeDB } = require('./db');
const { authMiddleware } = require('./auth');

const router = express.Router();

const SINGERS = [
  { id: 1, name: 'Фредди Меркьюри', band: 'Queen', country: 'Великобритания', years: '1946–1991', image: 'https://static.mk.ru/upload/entities/2026/09/07/21/personsImages/image/35/d6/c0/2d/793df4dd9e4b195d83cab90cb064b342.jpg' },
  { id: 2, name: 'Роберт Плант', band: 'Led Zeppelin', country: 'Великобритания', years: 'род. 1948', image: 'https://irecommend.ru/sites/default/files/imagecache/copyright1/user-images/2120469/hfNcE7mqCA1rZf7XuG6poQ.jpg' },
  { id: 3, name: 'Оззи Осборн', band: 'Black Sabbath', country: 'Великобритания', years: 'род. 1948', image: 'https://media.2x2tv.ru/content/images/2025/07/877b4c01666162fd40a83559cd63b7e8--1-.webp' },
  { id: 4, name: 'Джеймс Хэтфилд', band: 'Metallica', country: 'США', years: 'род. 1963', image: 'https://avatars.mds.yandex.net/i?id=1bacb09eada6a86b084e28057de7bae1_l-5869255-images-thumbs&n=13' },
  { id: 5, name: 'Брюс Дикинсон', band: 'Iron Maiden', country: 'Великобритания', years: 'род. 1958', image: 'https://i.ytimg.com/vi/hWSTsCsBb1w/maxresdefault.jpg' },
  { id: 6, name: 'Виктор Цой', band: 'Кино', country: 'СССР', years: '1962–1990', image: 'https://avatars.mds.yandex.net/get-kinopoisk-image/1629390/87f13267-8336-4f26-b914-cd862e6a8e35/1920x' },
  { id: 7, name: 'Егор Летов', band: 'Гражданская оборона', country: 'СССР / Россия', years: '1964–2008', image: 'https://seance.ru/wp-content/uploads/2018/02/letov-2018-01-500x333.jpg' },
  { id: 8, name: 'Валерий Кипелов', band: 'Ария', country: 'Россия', years: 'род. 1958', image: 'https://i.ytimg.com/vi/y2UDGg3H1bQ/maxresdefault.jpg?sqp=-oaymwEmCIAKENAF8quKqQMa8AEB-AH-CYAC0AWKAgwIABABGGQgZShRMA8=&rs=AOn4CLAad3wNe3-NJNeRtKOu7HfhVeR2cQ' },
  { id: 9, name: 'Юрий Шевчук', band: 'ДДТ', country: 'Россия', years: 'род. 1957', image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/ЮрийШевчук.jpg/960px-ЮрийШевчук.jpg?utm_source=ru.wikipedia.org&amp;utm_campaign=parser&amp;utm_content=thumbnail' },
  { id: 10, name: 'Александр Васильев', band: 'Сплин', country: 'Россия', years: 'род. 1969', image: 'https://cdn-media.tass.ru/width/1200_4ce85301/tass/m2/uploads/i/20190727/5111776.jpg' },
  { id: 11, name: 'Михаил Горшенёв', band: 'Король и Шут', country: 'Россия', years: '1973–2013', image: 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Король_и_Шут_на_Доброфест_2011.jpg?utm_source=ru.wikipedia.org&amp;utm_campaign=parser&amp;utm_content=thumbnail_unscaled' },
  { id: 12, name: 'Константин Кинчев', band: 'Алиса', country: 'Россия', years: 'род. 1958', image: 'https://avatars.mds.yandex.net/i?id=318c4ceb5104e0042b1e2f263ca5c9be_l-2417823-images-thumbs&n=13' },
  { id: 13, name: 'Вячеслав Бутусов', band: 'Наутилус Помпилиус', country: 'Россия', years: 'род. 1961', image: 'https://avatars.mds.yandex.net/i?id=36b9d59c7afbf6589be993f933ad2889_l-9242319-images-thumbs&n=13' },
  { id: 14, name: 'Борис Гребенщиков', band: 'Аквариум', country: 'Россия', years: 'род. 1953', image: 'https://avatars.mds.yandex.net/i?id=6a19b74362952abaad09cd14e64115a1_l-3767703-images-thumbs&n=13' },
  { id: 15, name: 'Илья Лагутенко', band: 'Мумий Тролль', country: 'Россия', years: 'род. 1968', image: 'https://s6.cdn.eg.ru/wp-content/uploads/2019/07/ilya-lagutenko2030101.jpg' }
];

router.get('/', (req, res) => {
  res.json(SINGERS);
});

router.get('/user/favorites', authMiddleware, (req, res) => {
  const db = readDB();
  const userFavs = db.favorites.filter(f => f.user_id === req.user.id).map(f => f.singer_id);
  const result = SINGERS.filter(s => userFavs.includes(s.id));
  res.json(result);
});

router.post('/:id/favorite', authMiddleware, (req, res) => {
  const singerId = parseInt(req.params.id);
  const db = readDB();
  
  const exists = db.favorites.find(f => f.user_id === req.user.id && f.singer_id === singerId);
  if (!exists) {
    db.favorites.push({ user_id: req.user.id, singer_id: singerId });
    writeDB(db);
  }
  res.json({ ok: true });
});

router.delete('/:id/favorite', authMiddleware, (req, res) => {
  const singerId = parseInt(req.params.id);
  const db = readDB();
  
  db.favorites = db.favorites.filter(f => !(f.user_id === req.user.id && f.singer_id === singerId));
  writeDB(db);
  res.json({ ok: true });
});

module.exports = router;

router.post('/suggest', authMiddleware, (req, res) => {
  const { name, band, country, years, image } = req.body;
  if (!name || !band) {
    return res.status(400).json({ error: 'Название и группа обязательны' });
  }

  const db = readDB();
  if (!db.suggestions) db.suggestions = [];

  const newSuggestion = {
    id: Date.now(),
    user_id: req.user.id,
    username: req.user.username,
    name,
    band,
    country: country || 'Не указано',
    years: years || 'Не указано',
    image: image || 'https://via.placeholder.com/250x220?text=No+Photo',
    created_at: new Date().toISOString()
  };

  db.suggestions.push(newSuggestion);
  writeDB(db);
  res.json({ ok: true, message: 'Заявка отправлена на модерацию' });
});

module.exports = router;