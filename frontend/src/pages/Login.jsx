import { useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { plural } from '../format.js'
import { safeReturnPath, useTitle } from '../hooks.js'
import { useAccount, useCart, useNotices } from '../session/contexts.js'

// Le champ visé par un message d'erreur de l'API (tous si le message n'en nomme aucun)
const FIELD_WORDS = { nom: /\bnom\b/i, email: /e-mail/i, mot_de_passe: /mot de passe/i }
const concerns = (error, name) =>
  Boolean(error) && (FIELD_WORDS[name].test(error) || !Object.values(FIELD_WORDS).some((w) => w.test(error)))

// Un champ de formulaire avec son étiquette ; l'erreur qui le concerne lui est reliée
function Field({ label, hint, error, errorId, name, ...input }) {
  const id = useId()
  const hintId = hint ? `${id}-aide` : null
  const invalid = concerns(error, name)
  const described = [hintId, invalid ? errorId : null].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={name} aria-invalid={invalid || undefined} aria-describedby={described} {...input} />
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
    </div>
  )
}

// Formulaire envoyé à l'API ; l'erreur renvoyée par l'API s'affiche sous les champs.
function AuthForm({ title, submitLabel, busyLabel, onSubmit, children }) {
  const titleId = useId()
  const errorId = useId()
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const form = useRef(null)

  // une erreur : le focus va au premier champ concerné
  useEffect(() => {
    if (error) form.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [error])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSubmit(new FormData(event.currentTarget))
    } catch (err) {
      setError(err.status ? err.message : 'Le serveur ne répond pas. Réessayez dans un instant.')
      setBusy(false)
    }
  }

  return (
    <form ref={form} className="card auth-form" aria-labelledby={titleId} onSubmit={submit} noValidate>
      <h2 id={titleId}>{title}</h2>
      {children({ error, errorId })}
      {error && (
        <p id={errorId} className="error-text" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button" disabled={busy}>
        {busy ? busyLabel : submitLabel}
      </button>
    </form>
  )
}

// Connexion et inscription. Après coup, retour à la page d'origine (?retour=/paiement) ;
// le panier est conservé par l'API.
export default function LoginPage() {
  useTitle('Connexion')
  const [params] = useSearchParams()
  const back = safeReturnPath(params.get('retour'))
  const { user, login, register, logout } = useAccount()
  const cart = useCart()
  const { notify } = useNotices()
  const navigate = useNavigate()

  async function onLogin(data) {
    const account = await login(String(data.get('email') ?? ''), String(data.get('mot_de_passe') ?? ''))
    notify(`Bonjour ${account.nom}, vous êtes connecté.`, { type: 'succes' })
    navigate(back, { replace: true })
  }

  async function onRegister(data) {
    const account = await register(
      String(data.get('nom') ?? ''),
      String(data.get('email') ?? ''),
      String(data.get('mot_de_passe') ?? ''),
    )
    notify(`Bienvenue ${account.nom}, votre compte est créé.`, { type: 'succes' })
    navigate(back, { replace: true })
  }

  if (user) {
    return (
      <main id="contenu" tabIndex={-1} className="page auth-page">
        <h1>Connexion</h1>
        <div className="card">
          <p>
            Vous êtes connecté en tant que <strong>{user.nom}</strong> ({user.email}).
          </p>
          <div className="actions">
            <Link className="button" to={back}>
              Continuer
            </Link>
            <button type="button" className="button secondary" onClick={() => logout()}>
              Se déconnecter
            </button>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main id="contenu" tabIndex={-1} className="page auth-page">
      <h1>Connexion</h1>
      <p className="lead">
        {back === '/paiement'
          ? 'Connectez-vous ou créez un compte pour payer.'
          : 'Connectez-vous ou créez un compte pour retrouver vos billets.'}
        {cart.count > 0 && ` Votre panier (${plural(cart.count, 'place')}) est conservé.`}
      </p>

      <div className="auth-grid">
        <AuthForm title="J'ai déjà un compte" submitLabel="Se connecter" busyLabel="Connexion…" onSubmit={onLogin}>
          {({ error, errorId }) => (
            <>
              <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" error={error} errorId={errorId} />
              <Field
                label="Mot de passe"
                name="mot_de_passe"
                type="password"
                autoComplete="current-password"
                error={error}
                errorId={errorId}
              />
            </>
          )}
        </AuthForm>

        <AuthForm title="Créer un compte" submitLabel="Créer mon compte" busyLabel="Création…" onSubmit={onRegister}>
          {({ error, errorId }) => (
            <>
              <Field label="Nom" name="nom" autoComplete="name" error={error} errorId={errorId} />
              <Field label="Adresse e-mail" name="email" type="email" autoComplete="email" error={error} errorId={errorId} />
              <Field
                label="Mot de passe"
                name="mot_de_passe"
                type="password"
                autoComplete="new-password"
                hint="8 caractères minimum."
                error={error}
                errorId={errorId}
              />
            </>
          )}
        </AuthForm>
      </div>
      <p className="muted small-print">
        Démo : n'utilisez pas un vrai mot de passe. Aucun e-mail n'est envoyé.
      </p>
    </main>
  )
}
