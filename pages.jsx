import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, money } from './api';
import { useAuth } from './App.jsx';

const FALLBACK = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=60';

/* ---------- Property card with favorite heart ---------- */
function Card({ p }) {
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const saved = user?.favorites?.includes(p._id);

  const toggle = async e => {
    e.preventDefault();
    if (!user) return nav('/login');
    const favorites = await api('/favorites/' + p._id, 'POST');
    setUser({ ...user, favorites });
  };

  return (
    <Link to={'/property/' + p._id} className="card">
      <div className="img" style={{ backgroundImage: `url(${p.image || FALLBACK})` }}>
        <span className="tag">{p.listingType === 'rent' ? 'For rent' : 'For sale'}</span>
        <button className={'heart' + (saved ? ' on' : '')} onClick={toggle} aria-label="Save property">{saved ? '♥' : '♡'}</button>
      </div>
      <div className="body">
        <strong>{money(p.price, p.listingType === 'rent')}</strong>
        <h3>{p.title}</h3>
        <p className="muted">{p.city} · {p.bedrooms} bed · {p.bathrooms} bath{p.area ? ` · ${p.area} sq ft` : ''}</p>
      </div>
    </Link>
  );
}

/* ---------- Home: listings + filters ---------- */
export function Home() {
  const empty = { q: '', city: '', type: '', listingType: '', minPrice: '', maxPrice: '', bedrooms: '', sort: '' };
  const [f, setF] = useState(empty);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = (filters = f) => {
    setLoading(true);
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    api('/properties?' + qs).then(setList).finally(() => setLoading(false));
  };
  useEffect(() => { load(empty); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <section className="hero">
        <h1>Find a home that fits your life</h1>
        <form className="filters" onSubmit={e => { e.preventDefault(); load(); }}>
          <input placeholder="Search by keyword" value={f.q} onChange={set('q')} />
          <input placeholder="City" value={f.city} onChange={set('city')} />
          <select value={f.listingType} onChange={set('listingType')}>
            <option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option>
          </select>
          <select value={f.type} onChange={set('type')}>
            <option value="">Any type</option><option value="house">House</option><option value="apartment">Apartment</option>
            <option value="villa">Villa</option><option value="plot">Plot</option>
          </select>
          <input type="number" placeholder="Min price ₹" value={f.minPrice} onChange={set('minPrice')} />
          <input type="number" placeholder="Max price ₹" value={f.maxPrice} onChange={set('maxPrice')} />
          <select value={f.bedrooms} onChange={set('bedrooms')}>
            <option value="">Any bedrooms</option>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n}+ bedrooms</option>)}
          </select>
          <select value={f.sort} onChange={set('sort')}>
            <option value="">Newest first</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
          </select>
          <button className="btn">Search</button>
          <button type="button" className="btn ghost" onClick={() => { setF(empty); load(empty); }}>Clear</button>
        </form>
      </section>
      <section className="wrap">
        {loading ? <p className="center">Loading properties…</p>
          : list.length === 0 ? <p className="center">No properties match these filters. Try widening your search.</p>
          : <div className="grid">{list.map(p => <Card key={p._id} p={p} />)}</div>}
      </section>
    </>
  );
}

/* ---------- Property details + contact owner ---------- */
export function PropertyPage() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [form, setForm] = useState({ phone: '', text: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => { api('/properties/' + id).then(setP).catch(e => setMsg(e.message)); }, [id]);
  if (!p) return <p className="center">{msg || 'Loading…'}</p>;

  const saved = user?.favorites?.includes(p._id);
  const fav = async () => {
    if (!user) return nav('/login');
    setUser({ ...user, favorites: await api('/favorites/' + p._id, 'POST') });
  };
  const send = async e => {
    e.preventDefault();
    try { setMsg((await api('/messages/' + p._id, 'POST', form)).message); setForm({ phone: '', text: '' }); }
    catch (err) { setMsg(err.message); }
  };

  return (
    <div className="wrap detail">
      <div className="photo" style={{ backgroundImage: `url(${p.image || FALLBACK})` }} />
      <div className="info">
        <h1>{p.title}</h1>
        <p className="price">{money(p.price, p.listingType === 'rent')}</p>
        <p className="muted">{p.address ? p.address + ', ' : ''}{p.city}</p>
        <p>{p.bedrooms} bedrooms · {p.bathrooms} bathrooms{p.area ? ` · ${p.area} sq ft` : ''} · {p.type}</p>
        <p>{p.description}</p>
        <p className="muted">Listed by {p.owner?.name}</p>
        <button className="btn ghost" onClick={fav}>{saved ? '♥ Saved' : '♡ Save property'}</button>

        <form className="box" onSubmit={send}>
          <h3>Contact the owner</h3>
          {!user ? <p><Link to="/login">Log in</Link> to send a message.</p> : <>
            <input placeholder="Your phone (optional)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <textarea required rows="4" placeholder="Hi, I'm interested in this property…" value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} />
            <button className="btn">Send message</button>
          </>}
          {msg && <p className="note">{msg}</p>}
        </form>
      </div>
    </div>
  );
}

/* ---------- Login / Register ---------- */
function AuthForm({ mode }) {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const submit = async e => {
    e.preventDefault();
    try { login(await api('/auth/' + mode, 'POST', f)); nav('/'); } catch (x) { setErr(x.message); }
  };
  return (
    <form className="box narrow" onSubmit={submit}>
      <h2>{mode === 'login' ? 'Log in' : 'Create your account'}</h2>
      {mode === 'register' && <input required placeholder="Full name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />}
      <input required type="email" placeholder="Email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} />
      <input required type="password" placeholder="Password (6+ characters)" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
      {err && <p className="error">{err}</p>}
      <button className="btn">{mode === 'login' ? 'Log in' : 'Sign up'}</button>
    </form>
  );
}
export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;

/* ---------- Favorites ---------- */
export function Favorites() {
  const [list, setList] = useState(null);
  useEffect(() => { api('/favorites').then(setList); }, []);
  if (!list) return <p className="center">Loading…</p>;
  return (
    <div className="wrap">
      <h2>Your saved properties</h2>
      {list.length === 0 ? <p>Nothing saved yet. Tap the heart on any property to save it.</p>
        : <div className="grid">{list.map(p => <Card key={p._id} p={p} />)}</div>}
    </div>
  );
}

/* ---------- Owner dashboard: add listing, my listings, inbox ---------- */
export function Dashboard() {
  const blank = { title: '', description: '', price: '', city: '', address: '', type: 'house', listingType: 'sale', bedrooms: 2, bathrooms: 1, area: '', image: '' };
  const [f, setF] = useState(blank);
  const [mine, setMine] = useState([]);
  const [inbox, setInbox] = useState([]);
  const [note, setNote] = useState('');
  const load = () => { api('/properties/mine/list').then(setMine); api('/messages/inbox').then(setInbox); };
  useEffect(load, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });

  const add = async e => {
    e.preventDefault();
    try { await api('/properties', 'POST', f); setF(blank); setNote('Listing submitted. It will appear after admin approval.'); load(); }
    catch (x) { setNote(x.message); }
  };
  const del = async id => { if (confirm('Delete this listing?')) { await api('/properties/' + id, 'DELETE'); load(); } };

  return (
    <div className="wrap two">
      <form className="box" onSubmit={add}>
        <h2>Add a property</h2>
        <input required placeholder="Title" value={f.title} onChange={set('title')} />
        <textarea rows="3" placeholder="Description" value={f.description} onChange={set('description')} />
        <div className="row"><input required type="number" placeholder="Price ₹" value={f.price} onChange={set('price')} />
          <input required placeholder="City" value={f.city} onChange={set('city')} /></div>
        <input placeholder="Address" value={f.address} onChange={set('address')} />
        <div className="row">
          <select value={f.listingType} onChange={set('listingType')}><option value="sale">For sale</option><option value="rent">For rent</option></select>
          <select value={f.type} onChange={set('type')}><option value="house">House</option><option value="apartment">Apartment</option><option value="villa">Villa</option><option value="plot">Plot</option></select>
        </div>
        <div className="row">
          <input type="number" placeholder="Bedrooms" value={f.bedrooms} onChange={set('bedrooms')} />
          <input type="number" placeholder="Bathrooms" value={f.bathrooms} onChange={set('bathrooms')} />
          <input type="number" placeholder="Area (sq ft)" value={f.area} onChange={set('area')} />
        </div>
        <input placeholder="Image URL" value={f.image} onChange={set('image')} />
        <button className="btn">Submit listing</button>
        {note && <p className="note">{note}</p>}
      </form>

      <div>
        <h2>My listings</h2>
        {mine.length === 0 && <p className="muted">You haven't listed anything yet.</p>}
        {mine.map(p => (
          <div className="rowitem" key={p._id}>
            <span><Link to={'/property/' + p._id}>{p.title}</Link> <em className={p.approved ? 'ok' : 'wait'}>{p.approved ? 'Live' : 'Awaiting approval'}</em></span>
            <button className="link danger" onClick={() => del(p._id)}>Delete</button>
          </div>
        ))}
        <h2>Messages from buyers</h2>
        {inbox.length === 0 && <p className="muted">No messages yet.</p>}
        {inbox.map(m => (
          <div className="msg" key={m._id}>
            <strong>{m.name}</strong> about <em>{m.property?.title}</em>
            <p>{m.text}</p>
            <small>{m.email}{m.phone ? ' · ' + m.phone : ''}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Admin panel ---------- */
export function Admin() {
  const [stats, setStats] = useState({});
  const [props, setProps] = useState([]);
  const [users, setUsers] = useState([]);
  const load = () => { api('/admin/stats').then(setStats); api('/admin/properties').then(setProps); api('/admin/users').then(setUsers); };
  useEffect(load, []);

  const approve = async (id, approved) => { await api(`/admin/properties/${id}/approve`, 'PUT', { approved }); load(); };
  const delProp = async id => { if (confirm('Delete property?')) { await api('/properties/' + id, 'DELETE'); load(); } };
  const delUser = async id => { if (confirm('Delete this user and their listings?')) { try { await api('/admin/users/' + id, 'DELETE'); load(); } catch (e) { alert(e.message); } } };

  return (
    <div className="wrap">
      <h2>Admin panel</h2>
      <div className="stats">
        {[['Users', stats.users], ['Properties', stats.properties], ['Pending approval', stats.pending], ['Messages', stats.messages]].map(([k, v]) =>
          <div key={k}><b>{v ?? '–'}</b><span>{k}</span></div>)}
      </div>

      <h3>Properties</h3>
      <div className="table">
        {props.map(p => (
          <div className="rowitem" key={p._id}>
            <span><Link to={'/property/' + p._id}>{p.title}</Link> — {p.city} — by {p.owner?.name}
              <em className={p.approved ? 'ok' : 'wait'}>{p.approved ? 'Live' : 'Pending'}</em></span>
            <span>
              <button className="link" onClick={() => approve(p._id, !p.approved)}>{p.approved ? 'Unpublish' : 'Approve'}</button>
              <button className="link danger" onClick={() => delProp(p._id)}>Delete</button>
            </span>
          </div>
        ))}
      </div>

      <h3>Users</h3>
      <div className="table">
        {users.map(u => (
          <div className="rowitem" key={u._id}>
            <span>{u.name} — {u.email} <em>{u.role}</em></span>
            {u.role !== 'admin' && <button className="link danger" onClick={() => delUser(u._id)}>Delete</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
