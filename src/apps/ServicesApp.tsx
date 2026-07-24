import { contactEmail, services } from "../data/portfolio"
import { PixelIcon } from "../components/PixelIcon"

export function ServicesApp() {
  return (
    <div className="services-app">
      <header className="control-panel-heading">
        <PixelIcon name="services" size={48} />
        <div>
          <h1>Pick a system to improve</h1>
          <p>
            Focused engagements with clear outcomes and published starting
            prices.
          </p>
        </div>
      </header>
      <div className="service-grid">
        {services.map((service) => (
          <article key={service.id}>
            <div className="service-icon">
              <PixelIcon name="services" size={31} />
            </div>
            <div className="service-copy">
              <span>{service.category}</span>
              <h2>{service.name}</h2>
              <p>{service.description}</p>
            </div>
            <div className="service-price">
              <small>Starting at</small>
              <strong>{service.price}</strong>
              <a
                href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Inquiry: ${service.name}`)}`}
              >
                Ask about this
              </a>
            </div>
          </article>
        ))}
      </div>
      <p className="price-note">
        Published prices are a starting point; scope is confirmed before work
        begins.
      </p>
    </div>
  )
}
