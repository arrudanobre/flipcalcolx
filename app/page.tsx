import { redirect } from 'next/navigation';

export default function Home() {
  // Inicialmente redirecionaremos para o Dashboard
  redirect('/dashboard');
}
