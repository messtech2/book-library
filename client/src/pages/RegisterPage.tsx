import React from 'react'
import { useMe } from '../hooks/useMe'
import { useRegister } from '../hooks/useRegister'
import { Link, useNavigate } from 'react-router'
import { useEffect } from 'react'
import FormField from '../components/FormField'

export default function RegisterPage() {
  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const firstName = formData.get('firstName') as string
    const lastName = formData.get('lastName') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    registerMutation.mutate(
      { firstName, lastName, email, password },
      { onSuccess: () => navigate('/login') },
    )
  }

  const registerMutation = useRegister()
  const { user } = useMe()
  const navigate = useNavigate()
  const { isPending } = registerMutation

  useEffect(() => {
    if (user) {
      navigate('/')
    }
  }, [user, navigate])

  return (
    <div className="max-w-md">
      <h1 className="mb-2 font-heading text-4xl font-medium text-ink lg:text-5xl">
        Create your account
      </h1>
      <p className="mb-8 text-muted">Register to borrow and return books.</p>

      <div className="rounded-3xl border border-line bg-surface p-7">
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <FormField name="firstName" label="First Name" type="text" />
          <FormField name="lastName" label="Last Name" type="text" />
          <FormField name="email" label="Email" type="email" />
          <FormField
            name="password"
            label="Password"
            type="password"
            autoComplete="new-password"
          />
          <button
            type="submit"
            disabled={isPending}
            className="h-12 rounded-full bg-slate px-8 font-semibold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Registering...' : 'Register'}
          </button>
        </form>
        {registerMutation.isError && (
          <p role="alert" className="mt-4 text-sm text-rose">
            {registerMutation.error.message}
          </p>
        )}
      </div>

      <p className="mt-5 text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-rose hover:underline">
          Login
        </Link>
      </p>
    </div>
  )
}
