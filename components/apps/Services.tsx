import { settings } from "@/app/content";

export function Services() {
  return (
    <div className="scroll services">
      {settings.services.map((service, index) => (
        <details key={service.name} name="services" open={index === 0}>
          <summary>{service.name}</summary>
          <p>{service.text}</p>
        </details>
      ))}
    </div>
  );
}
