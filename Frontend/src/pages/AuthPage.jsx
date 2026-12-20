import { useState } from 'react'
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';

const AuthPage = () => {
  const [login, setLogin] = useState(true);
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-10">
      {login ? <LoginForm state={setLogin}/> : <RegisterForm state={setLogin}/>}
    </div>
  )
};

export default AuthPage;