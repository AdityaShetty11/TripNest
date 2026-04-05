import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type TravelMode = 'solo' | 'group'

type AuthResponse = {
  token: string
  user_name: string
}

type TripResponse = {
  destination: string
  travel_mode: TravelMode
  group_size: number
  best_stays: Array<{
    name: string
    type: string
    price_range: string
    why_it_is_good: string
  }>
  must_visit_places: Array<{
    name: string
    reason_to_visit: string
  }>
  best_food_options: Array<{
    name: string
    signature_dish: string
  }>
  local_specialities: string[]
  itinerary: Array<{
    day: number
    morning: string
    afternoon: string
    evening: string
  }>
}

type PopularDestination = {
  destination: string
  searches: number
}

const apiBase = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api'

function App() {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [userName, setUserName] = useState('')

  const [destination, setDestination] = useState('Kyoto')
  const [travelMode, setTravelMode] = useState<TravelMode>('solo')
  const [groupSize, setGroupSize] = useState(2)
  const [tripDays, setTripDays] = useState(3)
  const [interestInput, setInterestInput] = useState('food, culture')

  const [trip, setTrip] = useState<TripResponse | null>(null)
  const [popular, setPopular] = useState<PopularDestination[]>([])
  const [error, setError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [tripLoading, setTripLoading] = useState(false)

  const interests = useMemo(
    () =>
      interestInput
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    [interestInput],
  )

  useEffect(() => {
    const loadPopular = async () => {
      try {
        const res = await fetch(`${apiBase}/trips/popular`)
        if (!res.ok) return
        const data: PopularDestination[] = await res.json()
        setPopular(data)
      } catch {
        setPopular([])
      }
    }

    void loadPopular()
  }, [])

  const submitAuth = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setAuthLoading(true)
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register'
      const payload =
        authMode === 'login'
          ? { email, password }
          : { name: name.trim(), email, password }

      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        throw new Error('Unable to authenticate. Check your input and try again.')
      }

      const data: AuthResponse = await res.json()
      setToken(data.token)
      setUserName(data.user_name)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setAuthLoading(false)
    }
  }

  const submitTrip = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setTripLoading(true)

    try {
      const res = await fetch(`${apiBase}/trips/plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          destination,
          travel_mode: travelMode,
          group_size: travelMode === 'solo' ? 1 : groupSize,
          trip_days: tripDays,
          interests,
        }),
      })

      if (!res.ok) {
        const body = (await res.json()) as { detail?: string }
        throw new Error(body.detail ?? 'Failed to build trip plan')
      }

      const data: TripResponse = await res.json()
      setTrip(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Trip planning failed')
    } finally {
      setTripLoading(false)
    }
  }

  return (
    <main className="page">
      <section className="hero-section">
        <p className="eyebrow">Trip Planner</p>
        <h1>Plan unforgettable solo and group trips in minutes.</h1>
        <p className="hero-copy">
          Search a destination and instantly get a practical itinerary, best stays,
          must-visit spots, great food options, and local specialties.
        </p>
        <div className="popular-row">
          {popular.length === 0 && <span className="chip muted">No trends yet</span>}
          {popular.map((item) => (
            <span className="chip" key={item.destination}>
              {item.destination} - {item.searches}
            </span>
          ))}
        </div>
      </section>

      <section className="grid">
        <article className="panel auth-panel">
          <div className="panel-head">
            <h2>{token ? `Welcome, ${userName}` : 'Sign in or create account'}</h2>
            <div className="mode-toggle">
              <button
                type="button"
                className={authMode === 'login' ? 'active' : ''}
                onClick={() => setAuthMode('login')}
              >
                Login
              </button>
              <button
                type="button"
                className={authMode === 'register' ? 'active' : ''}
                onClick={() => setAuthMode('register')}
              >
                Register
              </button>
            </div>
          </div>

          <form className="form" onSubmit={submitAuth}>
            {authMode === 'register' && (
              <label>
                Name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex"
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="at least 6 characters"
                required
                minLength={6}
              />
            </label>
            <button className="cta" type="submit" disabled={authLoading}>
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2>Build your itinerary</h2>
          </div>
          <form className="form" onSubmit={submitTrip}>
            <label>
              Destination
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Bali"
                required
              />
            </label>

            <div className="inline-fields">
              <label>
                Travel Mode
                <select
                  value={travelMode}
                  onChange={(e) => setTravelMode(e.target.value as TravelMode)}
                >
                  <option value="solo">Solo Traveler</option>
                  <option value="group">Group of Friends</option>
                </select>
              </label>

              <label>
                Days
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={tripDays}
                  onChange={(e) => setTripDays(Number(e.target.value))}
                />
              </label>
            </div>

            {travelMode === 'group' && (
              <label>
                Group Size
                <input
                  type="number"
                  min={2}
                  max={30}
                  value={groupSize}
                  onChange={(e) => setGroupSize(Number(e.target.value))}
                />
              </label>
            )}

            <label>
              Interests (comma separated)
              <input
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                placeholder="food, adventure, culture"
              />
            </label>
            <button className="cta secondary" type="submit" disabled={tripLoading}>
              {tripLoading ? 'Building your plan...' : 'Generate trip plan'}
            </button>
          </form>
          {error && <p className="error">{error}</p>}
        </article>
      </section>

      {trip && (
        <section className="results">
          <div className="result-head">
            <h2>{trip.destination} itinerary</h2>
            <span className="chip">
              {trip.travel_mode === 'solo' ? 'Solo' : 'Group'} - {trip.group_size} traveler
              {trip.group_size > 1 ? 's' : ''}
            </span>
          </div>

          <div className="result-grid">
            <article className="panel">
              <h3>Best Stay Options</h3>
              <ul>
                {trip.best_stays.map((stay) => (
                  <li key={stay.name}>
                    <strong>{stay.name}</strong>
                    <p>{stay.type} - {stay.price_range}</p>
                    <p>{stay.why_it_is_good}</p>
                  </li>
                ))}
              </ul>
            </article>

            <article className="panel">
              <h3>Must Visit Places</h3>
              <ul>
                {trip.must_visit_places.map((place) => (
                  <li key={place.name}>
                    <strong>{place.name}</strong>
                    <p>{place.reason_to_visit}</p>
                  </li>
                ))}
              </ul>
            </article>

            <article className="panel">
              <h3>Best Food Options</h3>
              <ul>
                {trip.best_food_options.map((food) => (
                  <li key={food.name}>
                    <strong>{food.name}</strong>
                    <p>{food.signature_dish}</p>
                  </li>
                ))}
              </ul>
            </article>

            <article className="panel">
              <h3>Local Specialities</h3>
              <ul>
                {trip.local_specialities.map((speciality) => (
                  <li key={speciality}>{speciality}</li>
                ))}
              </ul>
            </article>
          </div>

          <article className="panel itinerary-panel">
            <h3>Day-by-day itinerary</h3>
            <div className="timeline">
              {trip.itinerary.map((day) => (
                <div className="timeline-item" key={day.day}>
                  <h4>Day {day.day}</h4>
                  <p>
                    <strong>Morning:</strong> {day.morning}
                  </p>
                  <p>
                    <strong>Afternoon:</strong> {day.afternoon}
                  </p>
                  <p>
                    <strong>Evening:</strong> {day.evening}
                  </p>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}
    </main>
  )
}

export default App
