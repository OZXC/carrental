import { useEffect, useRef, useState, type FormEvent } from 'react'

const promotions = [
  {
    label: 'Sample weekend offer',
    title: 'Make room for a little detour.',
    description: 'Save 15% on selected weekend trips in this sample promotion.',
    image:
      'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=85',
  },
  {
    label: 'Sample long-stay offer',
    title: 'Take the longer way home.',
    description: 'A sample 10% saving on rentals of five days or more.',
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=85',
  },
  {
    label: 'Sample family offer',
    title: 'Bring everyone along.',
    description: 'A complimentary child seat in this example family bundle.',
    image:
      'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=2000&q=85',
  },
]

type Vehicle = {
  id: string
  name: string
  category: string
  transmission: string
  fuelType: string
  seats: number
  dailyRate: number
  currency: string
  imageUrl: string
}

type VehicleCatalogResponse = {
  vehicles: Vehicle[]
  isSampleData: boolean
}

type RentalDates = {
  pickupDate: string
  returnDate: string
}

type FleetStatus = 'loading' | 'ready' | 'error'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isVehicle(value: unknown): value is Vehicle {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    typeof value.transmission === 'string' &&
    typeof value.fuelType === 'string' &&
    typeof value.seats === 'number' &&
    typeof value.dailyRate === 'number' &&
    Number.isFinite(value.dailyRate) &&
    typeof value.currency === 'string' &&
    /^[A-Z]{3}$/.test(value.currency) &&
    typeof value.imageUrl === 'string'
  )
}

function isVehicleCatalogResponse(
  value: unknown,
): value is VehicleCatalogResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.vehicles) &&
    value.vehicles.every(isVehicle) &&
    typeof value.isSampleData === 'boolean'
  )
}

function getLocalDateOffset(days: number): string {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function createDefaultRentalDates(): RentalDates {
  return {
    pickupDate: getLocalDateOffset(1),
    returnDate: getLocalDateOffset(4),
  }
}

function formatRentalDate(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatDailyRate(vehicle: Vehicle): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: vehicle.currency,
    maximumFractionDigits: 0,
  }).format(vehicle.dailyRate)
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      aria-hidden="true"
      className="chevron-icon"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function App() {
  const [activePromotion, setActivePromotion] = useState(0)
  const [rentalDates, setRentalDates] = useState(createDefaultRentalDates)
  const [searchedDates, setSearchedDates] = useState(createDefaultRentalDates)
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [isSampleData, setIsSampleData] = useState(true)
  const [fleetStatus, setFleetStatus] = useState<FleetStatus>('loading')
  const [dateError, setDateError] = useState('')
  const vehicleTrack = useRef<HTMLDivElement>(null)
  const promotion = promotions[activePromotion]
  const minPickupDate = getLocalDateOffset(0)

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      pickupDate: searchedDates.pickupDate,
      returnDate: searchedDates.returnDate,
    })

    async function loadVehicles() {
      setFleetStatus('loading')

      try {
        const response = await fetch(`/api/vehicles?${params}`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Vehicle search responded with ${response.status}`)
        }

        const payload: unknown = await response.json()

        if (!isVehicleCatalogResponse(payload)) {
          throw new Error('Vehicle search returned an invalid response')
        }

        setVehicles(payload.vehicles)
        setIsSampleData(payload.isSampleData)
        setFleetStatus('ready')
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return
        }

        setVehicles([])
        setFleetStatus('error')
      }
    }

    void loadVehicles()

    return () => controller.abort()
  }, [searchedDates])

  function movePromotion(direction: -1 | 1) {
    setActivePromotion(
      (current) => (current + direction + promotions.length) % promotions.length,
    )
  }

  function moveVehicles(direction: -1 | 1) {
    const track = vehicleTrack.current
    const firstCard = track?.querySelector<HTMLElement>('.vehicle-card')

    if (!track || !firstCard) {
      return
    }

    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    track.scrollBy({
      left: direction * (firstCard.offsetWidth + gap),
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  function searchAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!rentalDates.pickupDate || !rentalDates.returnDate) {
      setDateError('Choose both a pick-up date and a return date.')
      return
    }

    if (rentalDates.pickupDate < minPickupDate) {
      setDateError('The pick-up date cannot be in the past.')
      return
    }

    if (rentalDates.returnDate <= rentalDates.pickupDate) {
      setDateError('Choose a return date later than your pickup date.')
      return
    }

    setDateError('')
    setSearchedDates({ ...rentalDates })
  }

  return (
    <div className="site-shell" id="top">
      <header className="site-header">
        <div className="page-container header-content">
          <a className="brand" href="#top" aria-label="Roadtrip home">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="m4 14 1.6-5.2A2.5 2.5 0 0 1 8 7h8a2.5 2.5 0 0 1 2.4 1.8L20 14m-16 0h16v4H4v-4Zm3 4v1.5m10-1.5v1.5M7 11h.01M17 11h.01"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="brand-name">
              Roadtrip<span aria-hidden="true">.</span>
            </span>
          </a>

          <nav className="main-navigation" aria-label="Main navigation">
            <a href="#cars">Explore cars</a>
            <a href="#how-it-works">How it works</a>
          </nav>

          <a className="button button-dark header-cta" href="#availability">
            Find a car
          </a>
        </div>
      </header>

      <main>
        <section className="page-container promotion-section" aria-label="Promotions">
          <div
            className="promotion-carousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="Sample promotions"
          >
            <img
              className="promotion-image"
              src={promotion.image}
              alt=""
              fetchPriority="high"
            />
            <div className="promotion-shade" />
            <div
              className="promotion-content"
              role="group"
              aria-roledescription="slide"
              aria-label={`${activePromotion + 1} of ${promotions.length}`}
              aria-live="polite"
              aria-atomic="true"
            >
              <span className="sample-pill">
                <span className="sample-dot" aria-hidden="true" />
                Sample offer
              </span>
              <p className="eyebrow">{promotion.label}</p>
              <h1>{promotion.title}</h1>
              <p className="promotion-description">{promotion.description}</p>
              <a className="button button-gold" href="#availability">
                Check availability
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <div
              className="promotion-controls"
              role="group"
              aria-label="Promotion controls"
            >
              <span className="promotion-count">
                0{activePromotion + 1} <span>/ 0{promotions.length}</span>
              </span>
              <button
                className="icon-button icon-button-on-dark"
                type="button"
                aria-label="Previous promotion"
                onClick={() => movePromotion(-1)}
              >
                <Chevron direction="left" />
              </button>
              <button
                className="icon-button icon-button-on-dark"
                type="button"
                aria-label="Next promotion"
                onClick={() => movePromotion(1)}
              >
                <Chevron direction="right" />
              </button>
            </div>
          </div>
          <p className="sample-disclaimer">
            Offers, fleet, availability, and prices on this page are examples only.
          </p>
        </section>

        <section
          className="page-container availability-section"
          id="availability"
          aria-label="Search vehicle availability"
        >
          <div className="availability-card">
            <form
              className="availability-form"
              noValidate
              onSubmit={searchAvailability}
            >
              <label className="date-field">
                <span>Pick-up date</span>
                <input
                  type="date"
                  value={rentalDates.pickupDate}
                  min={minPickupDate}
                  required
                  aria-describedby={dateError ? 'date-search-error' : undefined}
                  aria-invalid={dateError ? true : undefined}
                  onChange={(event) => {
                    setRentalDates((current) => ({
                      ...current,
                      pickupDate: event.target.value,
                    }))
                    setDateError('')
                  }}
                />
              </label>
              <label className="date-field">
                <span>Return date</span>
                <input
                  type="date"
                  value={rentalDates.returnDate}
                  min={rentalDates.pickupDate || minPickupDate}
                  required
                  aria-describedby={dateError ? 'date-search-error' : undefined}
                  aria-invalid={dateError ? true : undefined}
                  onChange={(event) => {
                    setRentalDates((current) => ({
                      ...current,
                      returnDate: event.target.value,
                    }))
                    setDateError('')
                  }}
                />
              </label>
              <button className="button button-gold search-button" type="submit">
                Check dates
                <span aria-hidden="true">→</span>
              </button>
            </form>
            {dateError && (
              <p className="date-error" id="date-search-error" role="alert">
                {dateError}
              </p>
            )}
            <p className="availability-note">
              Sample dates and reservations only. Searching does not create a
              booking or collect payment.
            </p>
          </div>
        </section>

        <section className="page-container fleet-section" id="cars">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-dark">Availability preview</p>
              <h2>Find the right car for your plans.</h2>
              <p className="section-description">
                Cars shown are matched to your selected dates.
              </p>
            </div>
            {fleetStatus === 'ready' && vehicles.length > 0 && (
              <div
                className="fleet-controls"
                role="group"
                aria-label="Car carousel controls"
              >
                <button
                  className="icon-button icon-button-light"
                  type="button"
                  aria-label="Previous cars"
                  onClick={() => moveVehicles(-1)}
                >
                  <Chevron direction="left" />
                </button>
                <button
                  className="icon-button icon-button-light"
                  type="button"
                  aria-label="Next cars"
                  onClick={() => moveVehicles(1)}
                >
                  <Chevron direction="right" />
                </button>
              </div>
            )}
          </div>

          <p
            className="availability-summary"
            aria-live="polite"
            aria-busy={fleetStatus === 'loading'}
          >
            {fleetStatus === 'loading' &&
              `Checking cars for ${formatRentalDate(searchedDates.pickupDate)} – ${formatRentalDate(searchedDates.returnDate)}…`}
            {fleetStatus === 'ready' &&
              `${vehicles.length} ${vehicles.length === 1 ? 'car' : 'cars'} available for ${formatRentalDate(searchedDates.pickupDate)} – ${formatRentalDate(searchedDates.returnDate)}${isSampleData ? ' · sample availability' : ''}`}
          </p>

          {fleetStatus === 'error' && (
            <div className="fleet-message fleet-error" role="alert">
              <p>
                We couldn’t load the car list. Check that the API and database
                are running, then try again.
              </p>
              <button
                className="button button-dark"
                type="button"
                onClick={() => setSearchedDates((current) => ({ ...current }))}
              >
                Try again
              </button>
            </div>
          )}
          {fleetStatus === 'ready' && vehicles.length === 0 && (
            <div className="fleet-message">
              No cars are available for those dates. Try a different rental period.
            </div>
          )}
          {fleetStatus === 'ready' && vehicles.length > 0 && (
            <>
              <div
                className="vehicle-track"
                ref={vehicleTrack}
                role="region"
                aria-label={`${vehicles.length} available cars`}
                tabIndex={0}
              >
                {vehicles.map((vehicle) => (
                  <article className="vehicle-card" key={vehicle.id}>
                    <div className="vehicle-photo-wrap">
                      <img
                        className="vehicle-photo"
                        src={vehicle.imageUrl}
                        alt={`Illustrative sample ${vehicle.category.toLowerCase()} car`}
                        loading="lazy"
                      />
                      <span className="vehicle-category">{vehicle.category}</span>
                      <span className="availability-label">
                        <span className="availability-dot" aria-hidden="true" />
                        {isSampleData ? 'Available · sample' : 'Available'}
                      </span>
                    </div>
                    <div className="vehicle-details">
                      <div className="vehicle-title-row">
                        <div>
                          <p className="vehicle-year">
                            {isSampleData ? 'Sample listing' : 'Vehicle'}
                          </p>
                          <h3>{vehicle.name}</h3>
                        </div>
                        <p className="vehicle-price">
                          <strong>{formatDailyRate(vehicle)}</strong>
                          <span>
                            {vehicle.currency} / day
                            {isSampleData ? ' · sample' : ''}
                          </span>
                        </p>
                      </div>
                      <ul
                        className="vehicle-specs"
                        aria-label={`${vehicle.name} details`}
                      >
                        <li>{vehicle.transmission}</li>
                        <li>{vehicle.seats} seats</li>
                        <li>{vehicle.fuelType}</li>
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
              <p className="carousel-hint">
                Swipe or use the arrows to see more cars.
              </p>
            </>
          )}
        </section>

        <section className="journey-section" id="how-it-works">
          <div className="page-container journey-content">
            <div className="journey-intro">
              <p className="eyebrow eyebrow-dark">A smoother way to get there</p>
              <h2>Your next trip, made simple.</h2>
              <p>
                We’re building an easy way to find a car, choose your dates, and
                get on your way.
              </p>
            </div>
            <div className="journey-note">
              <span className="journey-note-icon" aria-hidden="true">i</span>
              <p>
                This is a preview using sample cars and offers. Live availability
                and booking are not available yet.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="page-container footer-content">
          <a className="brand footer-brand" href="#top" aria-label="Roadtrip home">
            <span className="brand-name">
              Roadtrip<span aria-hidden="true">.</span>
            </span>
          </a>
          <p>
            Demo experience · Sample listings, offers, availability, and USD
            prices are not real rental terms.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
