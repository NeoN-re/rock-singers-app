const { useState, useEffect, createContext, useContext } = React;

const AuthContext = createContext(null);

function useAuth() {
  return useContext(AuthContext);
}

function api(path, options = {}, token) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  return fetch('/api' + path, { ...options, headers }).then(async (r) => {
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || 'Request failed');
    return data;
  });
}

function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  function saveAuth(t, u) {
    setToken(t);
    setUser(u);
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(u));
  }

  function logout() {
    setToken('');
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return (
    <AuthContext.Provider value={{ token, user, saveAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function AuthForm() {
  const { saveAuth } = useAuth();
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await api('/auth/' + mode, {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      saveAuth(data.token, data.user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-box card">
      <h2>{mode === 'login' ? 'Вход' : 'Регистрация'}</h2>
      <form onSubmit={submit}>
        <input placeholder="Имя пользователя" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <div className="error">{error}</div>}
        <button type="submit">{mode === 'login' ? 'Войти' : 'Зарегистрироваться'}</button>
      </form>
      <button className="secondary" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'Нет аккаунта? Регистрация' : 'Есть аккаунт? Вход'}
      </button>
    </div>
  );
}

function SingersList({ favorites, onToggleFavorite }) {
  const [singers, setSingers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/singers').then(setSingers).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <h2>Рок-певцы</h2>
      <div className="grid">
        {singers.map((s) => {
          const isFav = favorites.some((f) => f.id === s.id);
          return (
            <div key={s.id} className="card">
              <img src={s.image} alt={s.name} className="singer-img" />
              <h3>{s.name}</h3>
              <p>Группа: {s.band}</p>
              <p>Страна: {s.country}</p>
              <p>Годы: {s.years}</p>
              <button className={isFav ? '' : 'secondary'} onClick={() => onToggleFavorite(s, isFav)}>
                {isFav ? '★ В избранном' : '☆ В избранное'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SuggestForm() {
  const { token } = useAuth();
  const [form, setForm] = useState({ name: '', band: '', country: '', years: '', image: '' });
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      await api('/singers/suggest', {
        method: 'POST',
        body: JSON.stringify(form)
      }, token);
      setStatus('Заявка успешно отправлена! Админ скоро её рассмотрит.');
      setForm({ name: '', band: '', country: '', years: '', image: '' });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="card" style={{ textAlign: 'left' }}>
      <h2>Предложить музыканта</h2>
      <p style={{ color: '#aaa', fontSize: '14px' }}>Если вы не нашли своего любимого исполнителя, заполните форму ниже.</p>
      <form className="suggest-form" onSubmit={submit}>
        <input name="name" placeholder="Имя исполнителя (обязательно)" value={form.name} onChange={handleChange} required />
        <input name="band" placeholder="Группа (обязательно)" value={form.band} onChange={handleChange} required />
        <input name="country" placeholder="Страна" value={form.country} onChange={handleChange} />
        <input name="years" placeholder="Годы жизни / Годы творчества" value={form.years} onChange={handleChange} />
        <input name="image" placeholder="Ссылка на фото (URL)" value={form.image} onChange={handleChange} />
        {error && <div className="error">{error}</div>}
        {status && <div className="success">{status}</div>}
        <button type="submit">Отправить заявку</button>
      </form>
    </div>
  );
}

function Cabinet() {
  const { token, user, logout } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('singers');

  function loadFavorites() {
    api('/singers/user/favorites', {}, token)
      .then(setFavorites)
      .catch((e) => setError(e.message));
  }

  useEffect(() => { loadFavorites(); }, []);

  async function toggleFavorite(singer, isFav) {
    setError('');
    try {
      if (isFav) {
        await api('/singers/' + singer.id + '/favorite', { method: 'DELETE' }, token);
      } else {
        await api('/singers/' + singer.id + '/favorite', { method: 'POST' }, token);
      }
      loadFavorites();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <header>
        <h1>Рок-певцы</h1>
        <nav>
          <span style={{ alignSelf: 'center', color: '#aaa' }}>Привет, {user.username}</span>
          <button className="secondary" onClick={logout}>Выйти</button>
        </nav>
      </header>
      
      <div className="tabs" style={{ marginBottom: '20px' }}>
        <button className={tab === 'singers' ? 'active' : ''} onClick={() => setTab('singers')}>Все певцы</button>
        <button className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}>Избранное ({favorites.length})</button>
        <button className={tab === 'suggest' ? 'active' : ''} onClick={() => setTab('suggest')}>Предложить своего</button>
      </div>

      {error && <div className="error">{error}</div>}
      
      {tab === 'singers' && <SingersList favorites={favorites} onToggleFavorite={toggleFavorite} />}
      
      {tab === 'favorites' && (
        <div>
          <h2>Избранное</h2>
          {favorites.length === 0 && <p>Пока пусто. Добавь певцов из общего списка.</p>}
          <div className="grid">
            {favorites.map((s) => (
              <div key={s.id} className="card">
                <img src={s.image} alt={s.name} className="singer-img" />
                <h3>{s.name}</h3>
                <p>Группа: {s.band}</p>
                <p>Страна: {s.country}</p>
                <p>Годы: {s.years}</p>
                <button className="secondary" onClick={() => toggleFavorite(s, true)}>Удалить из избранного</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'suggest' && <SuggestForm />}
    </div>
  );
}

function App() {
  const { token } = useAuth();
  return (
    <div className="container">
      {token ? <Cabinet /> : <AuthForm />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);