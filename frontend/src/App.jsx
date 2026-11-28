import React,{createContext,useContext,useEffect,useRef,useState}from'react';import{Routes,Route,Navigate,useNavigate,NavLink,useLocation}from'react-router-dom';import{motion,AnimatePresence}from'framer-motion';import{Activity,AlertCircle,ArrowUpRight,Bell,Building2,CheckCircle2,ChevronDown,ClipboardList,FilePlus2,Home,LogOut,MapPin,Menu,Search,Settings,ShieldCheck,Users,X,Zap}from'lucide-react';import{Area,AreaChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis}from'recharts';import api from'./lib/api';
const Auth=createContext(null);const useAuth=()=>useContext(Auth);
function AuthProvider({children}){const[user,setUser]=useState(null);const[loading,setLoading]=useState(true);const navigate=useNavigate();useEffect(()=>{if(localStorage.getItem('cc_access'))api.get('/auth/me/').then(r=>setUser(r.data)).catch(()=>{}).finally(()=>setLoading(false));else setLoading(false)},[]);const login=async(username,password)=>{const{data}=await api.post('/auth/login/',{username,password});localStorage.setItem('cc_access',data.access);localStorage.setItem('cc_refresh',data.refresh);const me=await api.get('/auth/me/');setUser(me.data);navigate('/dashboard')};const register=async(payload)=>{await api.post('/auth/register/',payload);await login(payload.username,payload.password)};const logout=()=>{localStorage.removeItem('cc_access');localStorage.removeItem('cc_refresh');setUser(null);navigate('/login')};return <Auth.Provider value={{user,loading,login,register,logout}}>{children}</Auth.Provider>}
const cities=['Hyderabad','Bangalore','Delhi','Mumbai'];const demoStats=[{name:'Mon',issues:18},{name:'Tue',issues:26},{name:'Wed',issues:21},{name:'Thu',issues:38},{name:'Fri',issues:31},{name:'Sat',issues:45},{name:'Sun',issues:36}];
function App(){return <AuthProvider><Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/*" element={<Protected><Shell/></Protected>}/></Routes></AuthProvider>}
function Protected({children}){const{user,loading}=useAuth();if(loading)return <div className="loader"><div className="spinner"/>Preparing your workspace…</div>;return user?children:<Navigate to="/login" replace/>}
function AuthPage({mode}){const{login,register}=useAuth();const[busy,setBusy]=useState(false);const[error,setError]=useState('');const nav=useNavigate();const submit=async e=>{e.preventDefault();setBusy(true);setError('');const f=new FormData(e.currentTarget);try{if(mode==='login')await login(f.get('username'),f.get('password'));else await register(Object.fromEntries(f));}catch(err){setError(err.response?.data?.detail||Object.values(err.response?.data||{}).flat().join(' ')||'Unable to continue. Check your details and try again.')}finally{setBusy(false)}};return <div className="auth-page"><div className="auth-art"><div className="brand light"><span className="brand-mark"><ShieldCheck size={21}/></span>Civic<span>Pulse</span></div><div className="art-copy"><span className="eyebrow">A BETTER CITY STARTS HERE</span><h1>Your voice.<br/>Your city.<br/><em>Your impact.</em></h1><p>One platform to report local issues, follow progress, and help build communities that work better for everyone.</p><div className="art-pills"><span><CheckCircle2 size={15}/> Transparent tracking</span><span><Zap size={15}/> Faster resolution</span></div></div><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-bottom">CIVIC TECHNOLOGY · BUILT FOR PEOPLE</div></div><div className="auth-form-wrap"><div className="auth-form"><div className="mobile-brand brand"><span className="brand-mark"><ShieldCheck size={21}/></span>Civic<span>Pulse</span></div><span className="eyebrow">WELCOME {mode==='login'?'BACK':'ABOARD'}</span><h2>{mode==='login'?'Sign in to your account':'Create your account'}</h2><p className="muted">{mode==='login'?'Pick up where your community left off.':'Join your neighbours in making a difference.'}</p><form onSubmit={submit}>{mode==='register'&&<><label>Full name<input name="first_name" placeholder="Your name" required/></label><label>Email address<input name="email" type="email" placeholder="you@example.com" required/></label></>}<label>Username<input name="username" autoComplete="username" placeholder="Enter your username" required/></label><label>Password<input name="password" type="password" autoComplete={mode==='login'?'current-password':'new-password'} placeholder="At least 8 characters" minLength="8" required/></label>{error&&<div className="error-msg"><AlertCircle size={16}/>{error}</div>}<button className="btn primary full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}<ArrowUpRight size={17}/></button></form><p className="switch-auth">{mode==='login'?"New to CivicPulse?":"Already have an account?"} <button onClick={()=>nav(mode==='login'?'/register':'/login')}>{mode==='login'?'Create an account':'Sign in'}</button></p><div className="auth-foot">Secure civic services · Your information stays protected</div></div></div></div>}

function Shell() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [city, setCity] = useState(user?.workspace_name || 'Hyderabad');

  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const loc = useLocation();
  const navigate = useNavigate();

  const admin = user?.role === 'ADMIN' || user?.role === 'STAFF';

  const nav = [
    { to: '/dashboard', label: 'Overview', icon: Home },
    { to: '/complaints', label: 'My complaints', icon: ClipboardList },
    { to: '/new', label: 'Report an issue', icon: FilePlus2 }
  ];

  if (admin) {
    nav.push({ to: '/manage', label: 'Manage issues', icon: Building2 });
  }

  // Fetch notifications from Django API
  const fetchNotifications = async () => {
    setNotificationsLoading(true);

    try {
      const { data } = await api.get('/notifications/');
      const items = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : [];
      setNotifications(items);
    } catch (error) {
      console.error('Unable to load notifications:', error);
    } finally {
      setNotificationsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Close either menu when the user clicks elsewhere or presses Escape.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Mark notification as read
  const markAsRead = async (notification) => {
    if (!notification.is_read) {
      try {
        await api.post(
          `/notifications/${notification.id}/mark_read/`
        );

        setNotifications(previous =>
          previous.map(n =>
            n.id === notification.id
              ? { ...n, is_read: true }
              : n
          )
        );
      } catch (error) {
        console.error('Unable to mark notification as read:', error);
      }
    }

    setNotificationsOpen(false);

    if (notification.complaint) {
      navigate('/complaints');
    }
  };

  const toggleNotifications = () => {
    setNotificationsOpen(previous => !previous);
    setProfileOpen(false);

    if (!notificationsOpen) {
      fetchNotifications();
    }
  };

  const toggleProfile = () => {
    setProfileOpen(previous => !previous);
    setNotificationsOpen(false);
  };

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
  };

  const formatNotificationDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>

      <aside className={`sidebar ${mobile ? 'mobile-open' : ''}`}>
        <div className="side-brand">
          <span className="brand-mark">
            <ShieldCheck size={21}/>
          </span>

          {!collapsed && (
            <span>Civic<strong>Pulse</strong></span>
          )}

          <button
            className="mobile-close"
            onClick={() => setMobile(false)}
          >
            <X/>
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <div className="city-select">
          <MapPin size={16}/>
          <select
            value={city}
            onChange={e => setCity(e.target.value)}
          >
            {cities.map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <ChevronDown size={14}/>
        </div>

        <div className="nav-label">MENU</div>

        <nav>
          {nav.map(n => (
            <NavLink
              key={n.to}
              to={n.to}
              onClick={() => setMobile(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <n.icon size={18}/>
              {!collapsed && <span>{n.label}</span>}

              {n.to === '/complaints' && !collapsed && (
                <span className="nav-count">04</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <Activity size={17}/>
            </div>

            {!collapsed && (
              <>
                <strong>Need a hand?</strong>
                <p>Our civic support team is here to help.</p>
                <button onClick={() =>
                  window.open('mailto:support@civicpulse.local')
                }>
                  Contact support <ArrowUpRight size={13}/>
                </button>
              </>
            )}
          </div>

          <button className="nav-link" onClick={handleLogout}>
            <LogOut size={18}/>
            {!collapsed && <span>Sign out</span>}
          </button>

          <div className="side-version">
            {!collapsed && 'CIVICPULSE 1.0.0'}
          </div>
        </div>
      </aside>

      <main className="main-area">

        <header className="topbar">

          <button
            className="icon-btn mobile-menu"
            onClick={() => setMobile(true)}
          >
            <Menu/>
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span>
            <strong>
              {nav.find(n => n.to === loc.pathname)?.label || 'Overview'}
            </strong>
          </div>

          <div className="top-actions">

            <span className="live-pill">
              <i/> Systems operational
            </span>

            {/* Notifications */}
            <div className="header-dropdown" ref={notificationRef}>
              <button
                type="button"
                className="icon-btn notification-btn"
                title="Notifications"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-haspopup="dialog"
                onClick={toggleNotifications}
              >
                <Bell size={19}/>

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    className="dropdown-panel notification-panel"
                    role="dialog"
                    aria-label="Notifications"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                  >
                    <div className="dropdown-heading">
                      <div>
                        <strong>Notifications</strong>
                        <small>
                          {unreadCount} unread notifications
                        </small>
                      </div>

                      <button
                        className="dropdown-close"
                        onClick={() => setNotificationsOpen(false)}
                      >
                        <X size={17}/>
                      </button>
                    </div>

                    <div className="notification-list">

                      {notificationsLoading && (
                        <div className="dropdown-empty">
                          Loading notifications...
                        </div>
                      )}

                      {!notificationsLoading &&
                        notifications.length === 0 && (
                          <div className="dropdown-empty">
                            <Bell size={24}/>
                            <strong>You're all caught up!</strong>
                            <span>No notifications yet.</span>
                          </div>
                        )}

                      {!notificationsLoading &&
                        notifications.map(notification => (
                          <button
                            key={notification.id}
                            className={`notification-item ${
                              notification.is_read ? 'read' : 'unread'
                            }`}
                            onClick={() => markAsRead(notification)}
                          >
                            <span className="notification-icon">
                              <Bell size={16}/>
                            </span>

                            <span className="notification-content">
                              <strong>{notification.title}</strong>
                              <span>{notification.message}</span>
                              <small>
                                {formatNotificationDate(
                                  notification.created_at
                                )}
                              </small>
                            </span>

                            {!notification.is_read && (
                              <span className="unread-dot"/>
                            )}
                          </button>
                        ))}
                    </div>

                    <div className="dropdown-footer">
                      <button onClick={fetchNotifications}>
                        Refresh notifications
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="top-divider"/>

            {/* Profile dropdown */}
            <div className="header-dropdown profile-dropdown" ref={profileRef}>
              <button
                type="button"
                className="profile profile-trigger"
                onClick={toggleProfile}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <div className="avatar">
                  {(user?.first_name || user?.username || 'C')
                    .slice(0, 1).toUpperCase()}
                </div>

                <div className="profile-copy">
                  <strong>
                    {user?.first_name || user?.username}
                  </strong>
                  <small>{user?.role || 'CITIZEN'}</small>
                </div>

                <ChevronDown size={15}/>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    className="dropdown-panel profile-panel"
                    role="menu"
                    aria-label="Profile menu"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                  >
                    <div className="profile-dropdown-user">
                      <div className="avatar">
                        {(user?.first_name || user?.username || 'C')
                          .slice(0, 1).toUpperCase()}
                      </div>

                      <div>
                        <strong>
                          {user?.first_name || user?.username}
                        </strong>
                        <small>{user?.email || 'No email available'}</small>
                      </div>
                    </div>

                    <div className="profile-detail">
                      <span>Username</span>
                      <strong>{user?.username || '—'}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>Account role</span>
                      <strong>{user?.role || 'CITIZEN'}</strong>
                    </div>

                    <div className="profile-detail">
                      <span>Workspace</span>
                      <strong>{user?.workspace_name || city}</strong>
                    </div>

                    <div className="profile-menu-actions">
                      <button onClick={handleLogout}>
                        <LogOut size={17}/>
                        Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        <div className="page-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={loc.pathname}
              initial={{ opacity: 0, y: 9 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: .22 }}
            >
              {loc.pathname === '/dashboard'
                ? <Dashboard city={city}/>
                : loc.pathname === '/complaints'
                ? <Complaints/>
                : loc.pathname === '/new'
                ? <NewComplaint city={city}/>
                : loc.pathname === '/manage'
                ? <Manage/>
                : <Dashboard city={city}/>}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="footer">
          <span>© 2025 CivicPulse</span>
          <span>
            Built for better communities
            <span className="footer-heart">♥</span>
          </span>
        </footer>

      </main>
    </div>
  );
}
function PageHeading({eyebrow,title,subtitle,action}){return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>}
function Dashboard({city}){const{user}=useAuth();const[data,setData]=useState([]);const[loading,setLoading]=useState(true);useEffect(()=>{api.get('/complaints/').then(r=>setData(r.data.results||r.data)).catch(()=>setData([])).finally(()=>setLoading(false))},[]);const counts={total:data.length,pending:data.filter(x=>x.status==='PENDING').length,progress:data.filter(x=>x.status==='IN_PROGRESS').length,resolved:data.filter(x=>x.status==='RESOLVED').length};const cards=[{label:'Total reports',value:counts.total,sub:'All time submissions',icon:ClipboardList,tone:'blue'},{label:'Awaiting action',value:counts.pending,sub:'Needs attention',icon:AlertCircle,tone:'amber'},{label:'In progress',value:counts.progress,sub:'Being worked on',icon:Activity,tone:'violet'},{label:'Resolved',value:counts.resolved,sub:'Issues fixed',icon:CheckCircle2,tone:'green'}];return <><PageHeading eyebrow={`GOOD DAY, ${(user?.first_name||user?.username||'CITIZEN').toUpperCase()}`} title="Your civic overview" subtitle={`Here's what's happening in ${city}. Every report moves us forward.`} action={<a className="btn primary" href="/new"><FilePlus2 size={17}/> Report an issue</a>}/><div className="welcome-banner"><div className="welcome-text"><span className="banner-kicker"><Zap size={14}/> COMMUNITY IMPACT</span><h2>Small actions make<br/>a <em>big difference.</em></h2><p>See something that needs fixing? Let your city know. We'll help get it to the right people.</p><a href="/new" className="banner-link">Make a report <ArrowUpRight size={16}/></a></div><div className="banner-visual"><div className="sun"/><div className="city-skyline"><span/><span/><span/><span/><span/><span/><span/></div><div className="banner-ground"/><div className="floating-stat"><div className="float-icon"><CheckCircle2 size={16}/></div><div><strong>{counts.resolved} resolved</strong><small>Community progress</small></div></div></div><div className="banner-noise"/></div><div className="section-title"><div><h3>Your reports at a glance</h3><p>Live summary of your submitted issues</p></div><span className="updated-label"><i/> LIVE DATA</span></div><div className="stats-grid">{cards.map((c,i)=><motion.div className="stat-card" key={c.label} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:i*.07}}><div className={`stat-icon ${c.tone}`}><c.icon size={19}/></div><div className="stat-value">{loading?'—':c.value}</div><div className="stat-label">{c.label}</div><div className="stat-sub">{c.sub}</div></motion.div>)}</div><div className="dashboard-grid"><section className="panel activity-panel"><div className="panel-head"><div><h3>Community activity</h3><p>Illustrative weekly activity</p></div><span className="chart-period">Last 7 days <ChevronDown size={13}/></span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={demoStats} margin={{top:12,right:8,left:-25,bottom:0}}><defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4d7cff" stopOpacity={.2}/><stop offset="100%" stopColor="#4d7cff" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#edf0f5"/><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill:'#9aa4b5',fontSize:11}} dy={9}/><Tooltip contentStyle={{border:'1px solid #edf0f5',borderRadius:12,fontSize:12,boxShadow:'0 8px 24px #18294b12'}}/><Area type="monotone" dataKey="issues" stroke="#4d7cff" strokeWidth={2.5} fill="url(#areaFill)"/></AreaChart></ResponsiveContainer></div></section><section className="panel quick-panel"><div className="panel-head"><div><h3>Quick actions</h3><p>What would you like to do?</p></div></div><a className="quick-action" href="/new"><span className="quick-icon qi-blue"><FilePlus2 size={18}/></span><span><strong>Report a problem</strong><small>Tell us what's broken</small></span><ArrowUpRight size={17}/></a><a className="quick-action" href="/complaints"><span className="quick-icon qi-purple"><ClipboardList size={18}/></span><span><strong>Track a report</strong><small>Check your issue status</small></span><ArrowUpRight size={17}/></a><a className="quick-action" href="/complaints"><span className="quick-icon qi-green"><MapPin size={18}/></span><span><strong>My submissions</strong><small>View your report history</small></span><ArrowUpRight size={17}/></a></section></div><section className="panel recent-panel"><div className="panel-head"><div><h3>Recent reports</h3><p>Your latest civic submissions</p></div><a href="/complaints" className="text-link">View all <ArrowUpRight size={14}/></a></div>{data.length?data.slice(0,4).map(c=><ComplaintRow key={c.id} item={c}/>):<div className="empty-state"><div className="empty-icon"><ClipboardList size={22}/></div><strong>{loading?'Loading your reports…':'No reports yet'}</strong><p>{loading?'Fetching the latest updates.':'Your submitted complaints will appear here.'}</p>{!loading&&<a className="btn secondary small" href="/new">Create your first report</a>}</div>}</section></>}
function Status({value}){const map={PENDING:['Pending','pending'],IN_PROGRESS:['In progress','progress'],RESOLVED:['Resolved','resolved'],REJECTED:['Rejected','rejected']};const[s,c]=map[value]||[value,'pending'];return <span className={`status ${c}`}><i/>{s}</span>}
function ComplaintRow({item}){return <div className="complaint-row"><div className="issue-symbol">{item.category==='ROAD'?'⌁':item.category==='WATER'?'◉':item.category==='WASTE'?'♲':item.category==='LIGHT'?'✳':'⌖'}</div><div className="issue-main"><strong>{item.title}</strong><small>{item.ticket_id} · {item.address}</small></div><Status value={item.status}/><span className="row-date">{new Date(item.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</span></div>}
function Complaints(){const[data,setData]=useState([]);const[search,setSearch]=useState('');const[status,setStatus]=useState('');const[loading,setLoading]=useState(true);useEffect(()=>{api.get('/complaints/',{params:{search,status:status||undefined}}).then(r=>setData(r.data.results||r.data)).catch(()=>setData([])).finally(()=>setLoading(false))},[search,status]);return <><PageHeading eyebrow="YOUR ACTIVITY" title="My complaints" subtitle="Every report, every update — all in one place." action={<a className="btn primary" href="/new"><FilePlus2 size={17}/> New report</a>}/><div className="filter-bar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title, ticket or location…"/></div><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="REJECTED">Rejected</option></select></div><section className="panel complaints-list"><div className="list-header"><strong>All submissions</strong><span>{data.length} {data.length===1?'report':'reports'}</span></div>{loading?<div className="empty-state">Loading reports…</div>:data.length?data.map(c=><ComplaintRow key={c.id} item={c}/>):<div className="empty-state"><ClipboardList size={25}/><strong>No matching reports</strong><p>Try another search or create a new report.</p></div>}</section></>}
function NewComplaint({city}){const[departments,setDepartments]=useState([]);const[workspaces,setWorkspaces]=useState([]);const[busy,setBusy]=useState(false);const[message,setMessage]=useState('');const[error,setError]=useState('');useEffect(()=>{api.get('/departments/').then(r=>setDepartments(r.data.results||r.data)).catch(()=>{});api.get('/workspaces/').then(r=>setWorkspaces(r.data.results||r.data)).catch(()=>{})},[]);const submit=async e=>{e.preventDefault();setBusy(true);setError('');setMessage('');const f=new FormData(e.currentTarget);const payload=Object.fromEntries(f);payload.workspace=Number(payload.workspace);['latitude','longitude','landmark'].forEach(k=>{if(payload[k]==='')delete payload[k]});if(!payload.department)delete payload.department;else payload.department=Number(payload.department);try{const{data}=await api.post('/complaints/',payload);setMessage(`Your report ${data.ticket_id} has been submitted successfully.`);e.currentTarget.reset()}catch(err){setError(JSON.stringify(err.response?.data||'Please check the form and try again.'))}finally{setBusy(false)}};return <><PageHeading eyebrow="MAKE A DIFFERENCE" title="Report an issue" subtitle="A few details are all it takes to help improve your neighbourhood."/><div className="form-layout"><form className="panel report-form" onSubmit={submit}><div className="form-section-title"><span>01</span><div><h3>Issue details</h3><p>Tell us what needs attention.</p></div></div><label>Issue title <b>*</b><input name="title" maxLength="160" placeholder="e.g. Large pothole near community park" required/></label><div className="form-two"><label>Issue category <b>*</b><select name="category" required defaultValue=""><option value="" disabled>Select a category</option><option value="ROAD">Road damage</option><option value="WATER">Water supply</option><option value="WASTE">Garbage collection</option><option value="DRAINAGE">Drainage</option><option value="LIGHT">Streetlight</option><option value="OTHER">Other</option></select></label><label>Priority<select name="priority" defaultValue="MEDIUM"><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></label></div><label>Description <b>*</b><textarea name="description" rows="5" placeholder="Describe the issue, when you noticed it, and how it affects the community…" required/></label><div className="form-section-title location-title"><span>02</span><div><h3>Location</h3><p>Help the right team find the issue.</p></div></div><label>Workspace / city <b>*</b><select name="workspace" required defaultValue=""><option value="" disabled>Select a city (workspace)</option>{workspaces.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}</select><p className="field-hint">Choose the city where the issue is located.</p></label><label>Full address <b>*</b><input name="address" placeholder={`Street, area, ${city}`} required/></label><label>Nearby landmark<input name="landmark" placeholder="A nearby shop, school or landmark (optional)"/></label><div className="form-two"><label>Latitude<input name="latitude" type="number" step="any" placeholder="17.3850"/></label><label>Longitude<input name="longitude" type="number" step="any" placeholder="78.4867"/></label></div><div className="form-actions">{error&&<div className="error-msg">{error}</div>}{message&&<div className="success-msg"><CheckCircle2 size={17}/>{message}</div>}<button className="btn primary" disabled={busy}>{busy?'Submitting…':'Submit report'}<ArrowUpRight size={17}/></button></div></form><aside className="form-aside"><div className="aside-tip"><div className="tip-icon"><ShieldCheck size={20}/></div><h3>What happens next?</h3><ol><li><b>We receive your report</b><span>Your issue gets a unique tracking ID.</span></li><li><b>Right team gets notified</b><span>We route it to the relevant department.</span></li><li><b>Track the progress</b><span>Follow every status update in your dashboard.</span></li></ol></div><div className="privacy-note"><ShieldCheck size={17}/><span><strong>Your privacy matters</strong><small>Your contact details are only used to process this report.</small></span></div></aside></div></>}
function Manage(){const[data,setData]=useState([]);const[status,setStatus]=useState('');const[notice,setNotice]=useState('');const refresh=()=>api.get('/complaints/',{params:{status:status||undefined}}).then(r=>setData(r.data.results||r.data)).catch(()=>setData([]));useEffect(()=>{refresh()},[status]);const update=async(item,next)=>{try{await api.patch(`/complaints/${item.id}/`,{status:next});setNotice(`${item.ticket_id} updated.`);refresh()}catch{setNotice('Could not update this complaint. Check your role and permissions.')}};return <><PageHeading eyebrow="OPERATIONS CENTRE" title="Manage issues" subtitle="Review incoming reports and keep your city moving."/><div className="admin-notice"><ShieldCheck size={18}/><span>Department staff can access issues assigned to their department. Administrators can manage all reports.</span></div>{notice&&<div className="success-msg notice-msg">{notice}</div>}<div className="filter-bar"><div className="search-box"><Search size={17}/><span>Filter reports by status</span></div><select className="filter-select" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="REJECTED">Rejected</option></select></div><section className="panel complaints-list"><div className="list-header"><strong>Incoming reports</strong><span>{data.length} records</span></div>{data.map(c=><div className="manage-row" key={c.id}><div className="issue-main"><strong>{c.title}</strong><small>{c.ticket_id} · {c.address} · {c.citizen_name||'Citizen'}</small></div><Status value={c.status}/><select aria-label="Update status" value={c.status} onChange={e=>update(c,e.target.value)}><option value="PENDING">Pending</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="REJECTED">Rejected</option></select></div>)}{!data.length&&<div className="empty-state">No complaints found for this filter.</div>}</section></>}
export default App;