import type { Project } from "@/app/content";
import { AutoVideo } from "./AutoVideo";

export function Phones({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;

  return (
    <div className="dark-phones">
      {projects.map((project) =>
        project.phone ? (
          <AutoVideo
            key={project.slug}
            className="dark-phone"
            src={project.phone.src}
            poster={project.phonePoster?.src}
            width={390}
            height={844}
            label={`${project.name} website on a phone`}
          />
        ) : null,
      )}
    </div>
  );
}
