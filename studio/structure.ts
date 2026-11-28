import type { StructureResolver } from "sanity/structure";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import { CogIcon } from "@sanity/icons/Cog";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { HomeIcon } from "@sanity/icons/Home";
import { UsersIcon } from "@sanity/icons/Users";

const singleton = (S: Parameters<StructureResolver>[0], id: string, title: string, icon: typeof HomeIcon) =>
  S.listItem().title(title).id(id).icon(icon).child(S.document().schemaType(id).documentId(id).title(title));

export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Content")
    .items([
      singleton(S, "homePage", "Index", HomeIcon),
      orderableDocumentListDeskItem({ type: "project", title: "Work", S, context }),
      singleton(S, "studioPage", "Studio", UsersIcon),
      singleton(S, "contactPage", "Contact", EnvelopeIcon),
      S.divider(),
      singleton(S, "siteSettings", "Site", CogIcon),
    ]);
