import React from 'react'
import { useLogin } from '../hooks/useLogin';
import { useMe } from '../hooks/useMe';
import { Link, useNavigate } from 'react-router';
import { useEffect} from 'react';
import FormField from '../components/FormField';


export default function LoginPage() {



    const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;
        loginMutation.mutate({ email, password });
    };

    const loginMutation = useLogin();
    const { user } = useMe();
    const navigate = useNavigate();
    const { isPending } = loginMutation;

    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

   

  return (
    <div className="max-w-md">
      <h1 className="mb-2 font-heading text-4xl font-medium text-ink lg:text-5xl">Welcome back</h1>
      <p className="mb-8 text-muted">Sign in to borrow books and see what you have on loan.</p>

      <div className="rounded-3xl border border-line bg-surface p-7">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <FormField name="email" label="Email" type="email" />
          <FormField name="password" label="Password" type="password" />
          <button
            type="submit"
            disabled={isPending}
            className="h-12 rounded-full bg-slate px-8 font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Logging in...' : 'Login'}
          </button>
        </form>
        {loginMutation.isError && (
          <p role="alert" className="mt-4 text-sm text-rose">
            {(loginMutation.error as Error).message}
          </p>
        )}
      </div>

      <p className="mt-5 text-muted">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-rose hover:underline">Register</Link>
      </p>
    </div>
  )
}
