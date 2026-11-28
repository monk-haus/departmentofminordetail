"use client";

import { useState } from "react";
import type { Service } from "@/app/content";

export function Services({ services }: { services: Service[] }) {
  const [active, setActive] = useState(0);
  const current = services[active];

  if (!services.length) return null;

  return (
    <>
      <dl className="services-all">
        {services.map((service) => (
          <div key={service.name} className="services-entry">
            <dt className="services-name">{service.name}</dt>
            {service.text && <dd className="services-line">{service.text}</dd>}
          </div>
        ))}
      </dl>
      <div className="services">
        <ul className="services-list">
          {services.map((service, index) => (
            <li key={service.name}>
              <button
                type="button"
                className="services-item"
                aria-pressed={index === active}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
              >
                {service.name}
              </button>
            </li>
          ))}
        </ul>
        <p className="services-text" aria-live="polite">
          <span key={active} className="services-text-inner">
            {current?.text}
          </span>
        </p>
      </div>
    </>
  );
}
