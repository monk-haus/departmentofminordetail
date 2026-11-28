import { project } from "./project";
import { contactPage, homePage, siteSettings, studioPage } from "./pages";

export const schemaTypes = [project, homePage, studioPage, contactPage, siteSettings];

export const singletons = ["homePage", "studioPage", "contactPage", "siteSettings"];
