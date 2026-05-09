import { useState, useEffect, Component } from 'react'
import HackathonLoader from './components/HackathonLoader'
import NexusDashboard from './components/NexusDashboard'
import SplashScreen from './citizen/SplashScreen'
import AuthScreen from './citizen/AuthScreen'
import CitizenShell from './citizen/CitizenShell'
import './citizen/citizen.css'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem', color: 'red', background: '#fff', height: '100vh' }}>
          <h2>Something went wrong on your phone!</h2>
          <p>{this.state.error?.toString()}</p>
          <pre style={{ fontSize: '10px', overflowX: 'auto' }}>
            {this.state.error?.stack}
          </pre>
          <button onClick={() => window.localStorage.clear()}>Clear Cache</button>
        </div>
      );
    }
    return this.props.children;
  }
}

function MainApp() {
  const [loading, setLoading] = useState(true)
  const [route, setRoute] = useState(window.location.hash || '#/')
  
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 3200)
    const onHash = () => setRoute(window.location.hash || '#/')
    window.addEventListener('hashchange', onHash)
    return () => { clearTimeout(timer); window.removeEventListener('hashchange', onHash) }
  }, [])

  if (loading) {
    if (route === '#/admin') return <HackathonLoader onComplete={() => setLoading(false)} />
    return <SplashScreen onComplete={() => setLoading(false)} />
  }

  if (route === '#/admin') return <NexusDashboard />
  
  // Citizen app — check auth
  const session = localStorage.getItem('nc_session')
  if (!session) return <AuthScreen />
  
  let user = null;
  try {
    user = JSON.parse(session);
  } catch(e) {
    user = {};
  }
  
  return <CitizenShell user={user} />
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  )
}
