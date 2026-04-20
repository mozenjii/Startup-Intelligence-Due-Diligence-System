import { LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';

type Role = 'Analyst' | 'Admin';

type LoginProps = {
  onLogin: (role: Role, username: string) => void;
};

const demoUsers = [
  { username: 'analyst', password: 'analyst123', role: 'Analyst' as Role, description: 'Read-only scouting, reports, and due diligence review' },
  { username: 'admin', password: 'admin123', role: 'Admin' as Role, description: 'Full data management with insert, update, and delete access' },
];

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('analyst');
  const [password, setPassword] = useState('analyst123');
  const [error, setError] = useState('');

  const submitLogin = () => {
    const matchedUser = demoUsers.find((user) => user.username === username && user.password === password);
    if (!matchedUser) {
      setError('Invalid demo credentials');
      return;
    }
    setError('');
    onLogin(matchedUser.role, matchedUser.username);
  };

  return (
    <div className="min-h-screen bg-background grid grid-cols-[1.1fr_0.9fr]">
      <section className="p-12 flex flex-col justify-between border-r border-border">
        <div>
          <div className="flex items-center gap-3 mb-16">
            <div className="p-2 bg-primary text-primary-foreground rounded-md">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1>Startup Intelligence</h1>
              <p className="text-sm text-muted-foreground">VC due diligence workspace</p>
            </div>
          </div>

          <div className="max-w-2xl">
            <p className="text-sm text-muted-foreground mb-3">Internal investment platform</p>
            <h2 className="text-4xl mb-4">Scout, verify, and evaluate startups from structured data.</h2>
            <p className="text-muted-foreground max-w-xl">
              Analysts can explore market intelligence, run approved report actions, and shortlist companies.
              Admins can maintain startup, founder, funding, source, and exit records.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {['No raw SQL in UI', 'Role-based access', 'Backend-approved reports'].map((item) => (
            <div key={item} className="p-4 bg-card border border-border rounded-lg">
              <p className="text-sm">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="p-12 flex items-center justify-center">
        <div className="w-full max-w-md bg-card border border-border rounded-lg p-8">
          <div className="mb-8">
            <div className="p-2.5 bg-accent rounded-lg w-fit mb-4">
              <LockKeyhole size={22} />
            </div>
            <h2 className="mb-2">Sign in</h2>
            <p className="text-sm text-muted-foreground">Use one of the demo roles for the project preview.</p>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm mb-2 block">Username</label>
              <input
                className="w-full px-3 py-2.5 bg-input-background rounded-md outline-none"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </div>
            <div>
              <label className="text-sm mb-2 block">Password</label>
              <input
                className="w-full px-3 py-2.5 bg-input-background rounded-md outline-none"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive mb-4">{error}</p>}

          <button
            onClick={submitLogin}
            className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-md mb-6"
          >
            Sign in
          </button>

          <div className="space-y-3">
            {demoUsers.map((user) => (
              <button
                key={user.username}
                onClick={() => onLogin(user.role, user.username)}
                className="w-full p-4 border border-border hover:bg-accent rounded-lg text-left transition-colors"
              >
                <div className="flex items-start gap-3">
                  <UserRound size={18} className="mt-0.5 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p>{user.username}</p>
                      <span className="px-2 py-1 bg-accent text-xs rounded-md">{user.role}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{user.description}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
