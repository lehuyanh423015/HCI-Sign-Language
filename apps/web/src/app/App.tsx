import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Hand,
  House,
  BookOpen,
  History,
  Box,
  ScanFace,
  FlaskConical,
  ChevronRight,
  UserRound,
  Sparkles,
  ChartNoAxesColumnIncreasing,
  Settings,
  Target,
} from "lucide-react";
import { AppRoutes } from "./AppRoutes";
import { AccountMenu, useAccount } from './Account';
import { LearningProvider } from "./LearningState";
import { usePreferences } from './Preferences';

const links = [
  { to: "/", label: "Trang chủ", Icon: House },
  { to: "/lessons", label: "Bài học", Icon: BookOpen },
  { to: "/practice", label: "Luyện tập", Icon: Target },
  { to: "/review", label: "Ôn tập", Icon: History },
  { to: "/progress", label: "Tiến độ", Icon: ChartNoAxesColumnIncreasing },
];
const tools = [
  { to: "/technical-sign-preview", label: "Bản mẫu ký hiệu", Icon: Box },
  { to: "/technical-viewer", label: "Kiểm tra nhân vật", Icon: Hand },
  {
    to: "/technical-facial-viewer",
    label: "Biểu cảm khuôn mặt",
    Icon: ScanFace,
  },
  { to: "/demo", label: "Mô phỏng ôn tập", Icon: FlaskConical },
];
export function App() {
  const [profile, setProfile] = useState(() => {
    try {
      return localStorage.getItem("hci-vsl:profile") === "demo-b"
        ? "demo-b"
        : "demo-a";
    } catch {
      return "demo-a";
    }
  });
  const { user } = useAccount();
  const { pathname: path, search } = useLocation();
  const navigate = useNavigate();
  const { preferences } = usePreferences();
  useEffect(() => {
    document.documentElement.classList.toggle('signquest-large', preferences.largeText);
    return () => document.documentElement.classList.remove('signquest-large');
  }, [preferences.largeText]);
  const animePath = path === '/anime' || path.startsWith('/anime/');
  const [animePreference, setAnimePreference] = useState(() => {
    try { return animePath || localStorage.getItem('hci-vsl:theme') !== 'classic'; }
    catch { return true; }
  });
  const anime = animePath || animePreference;
  const home = anime ? '/anime' : '/';
  const navigation = [{ ...links[0], to: home }, ...links.slice(1)];
  const animatePage = anime && ['/anime', '/lessons', '/practice', '/review', '/results', '/progress', '/settings', '/about', '/profiles'].includes(path);
  function changeTheme() {
    const next = !anime;
    setAnimePreference(next);
    try { localStorage.setItem('hci-vsl:theme', next ? 'anime' : 'classic'); } catch { /* session only */ }
    if (next || animePath) void navigate(next ? '/anime' : '/');
  }
  const demo = path.startsWith('/demo') || new URLSearchParams(search).get('demo') === '1';
  const activeProfile = user && !demo ? user.id : profile;
  const lastPath = useRef(path);
  useEffect(() => {
    if (path !== lastPath.current) {
      lastPath.current = path;
      document.getElementById('content')?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }, [path]);
  const group = path === '/anime/practice' ? 'Luyện cùng Linh' :
    path === '/settings' ? 'Cài đặt' : path === '/about' ? 'Hướng dẫn' : path === '/profiles' ? 'Hồ sơ' :
    [...navigation, ...tools].find((x) =>
      x.to === "/" ? path === "/" : path.startsWith(x.to),
    )?.label ??
    (path.startsWith('/admin') ? 'Quản trị' : path === '/login' || path === '/register' ? 'Tài khoản' : path.startsWith("/results") ? "Kết quả" : "Kiểm tra nhận biết");
  return (
    <LearningProvider key={activeProfile} profile={activeProfile} account={!!user && !demo}>
      <div className={['workspace', anime && 'theme-anime', preferences.reduced && 'signquest-reduced'].filter(Boolean).join(' ')}>
        <a className="skip" href="#content">
          Đến nội dung
        </a>
        <aside className="sidebar">
          <Link className="brand" to={home}>
            <span className="brandmark">
              <Hand />
            </span>
            <span>Sign<b>Quest</b></span>
          </Link>
          <nav aria-label="Điều hướng chính">
            {navigation.map(({ to, label, Icon }) => (
              <NavLink key={to} end={to === home} to={to}>
                <Icon />
                {label}
              </NavLink>
            ))}
          </nav>
          <details
            className="toolmenu"
            open={tools.some((t) => t.to === path) || undefined}
          >
            <summary>Công cụ dự án</summary>
            {tools.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to}>
                <Icon />
                {label}
              </NavLink>
            ))}
          </details>
        </aside>
        <div className="stage">
          <header className="topbar">
            <span className="crumb">
              <Hand size={18} /> <span className="crumb-label">Không gian học</span> <ChevronRight size={15} />{" "}
              <strong>{group}</strong>
            </span>
            <div className="account-actions"><Link className="theme-toggle signquest-settings-link" to="/settings" aria-label="Cài đặt"><Settings size={18} aria-hidden="true" /></Link><button className="theme-toggle signquest-mode-link" type="button" onClick={changeTheme}>
              <Sparkles size={17} aria-hidden="true" /> {anime ? 'Cổ điển' : 'Anime'}
            </button><AccountMenu/>{demo && <label className="profile">
              <UserRound size={18} />
              <select
                aria-label="Hồ sơ minh họa"
                value={profile}
                onChange={(e) => {
                  setProfile(e.target.value);
                  try {
                    localStorage.setItem("hci-vsl:profile", e.target.value);
                  } catch {
                    /* session only */
                  }
                }}
              >
                <option value="demo-a">Hồ sơ A</option>
                <option value="demo-b">Hồ sơ B</option>
              </select>
            </label>}</div>
          </header>
          <main id="content" tabIndex={-1}>
            {animatePage ? <div key={path} className="anime-page-enter"><AppRoutes anime /></div>
              : <AppRoutes anime={anime} />}
            <details className="mobile-tools">
              <summary>Công cụ dự án</summary>
              {tools.map((t) => (
                <Link key={t.to} to={t.to}>
                  {t.label}
                </Link>
              ))}
            </details>
          </main>
        </div>
        <nav className="mobile-nav" aria-label="Điều hướng di động">
          {navigation.map(({ to, label, Icon }) => (
            <NavLink key={to} end={to === home} to={to}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </LearningProvider>
  );
}
