CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS singers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  band VARCHAR(100) NOT NULL,
  country VARCHAR(60) NOT NULL,
  years VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  singer_id INTEGER REFERENCES singers(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, singer_id)
);

INSERT INTO singers (name, band, country, years) VALUES
('Фредди Меркьюри', 'Queen', 'Великобритания', '1946–1991'),
('Роберт Плант', 'Led Zeppelin', 'Великобритания', 'род. 1948'),
('Оззи Осборн', 'Black Sabbath', 'Великобритания', 'род. 1948'),
('Аксл Роуз', 'Guns N'' Roses', 'США', 'род. 1962'),
('Курт Кобейн', 'Nirvana', 'США', '1967–1994'),
('Джеймс Хэтфилд', 'Metallica', 'США', 'род. 1963'),
('Брюс Дикинсон', 'Iron Maiden', 'Великобритания', 'род. 1958'),
('Стивен Тайлер', 'Aerosmith', 'США', 'род. 1948'),
('Дэвид Боуи', 'Solo', 'Великобритания', '1947–2016'),
('Виктор Цой', 'Кино', 'СССР', '1962–1990'),
('Боно', 'U2', 'Ирландия', 'род. 1960'),
('Эдди Веддер', 'Pearl Jam', 'США', 'род. 1964');