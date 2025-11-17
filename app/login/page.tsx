import { LoginForm } from '@/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Gameshift Demo</h1>
          <p className="text-gray-600">Login to access your dashboard and purchases</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}

