export const studio = "JS Infradesign";
export const description = "JS Infradesign is an interior design studio shaping residential and commercial spaces through thoughtful layouts, natural materials and considered details.";
export const siteUrl = process.env.SITE_URL || "http://localhost:3000";

export const projects = [
  { slug: "the-grey-house", title: "The Grey House", kind: "Residential", detail: "A calm, textural family home shaped by natural light and a restrained material palette.", service: "Full-service interior design", image: "grey-house", alt: "A refined neutral living room with a sofa and layered natural textures" },
  { slug: "soft-geometry", title: "Soft Geometry", kind: "Residential", detail: "A contemporary residence that pairs sculptural forms with soft, tactile finishes.", service: "Renovation & furnishing", image: "soft-geometry", alt: "A softly lit minimalist interior with sculptural furniture" },
  { slug: "the-quiet-edit", title: "The Quiet Edit", kind: "Commercial", detail: "An intimate hospitality space, designed around the natural rhythm of the day.", service: "Commercial interiors", image: "quiet-edit", alt: "A contemporary hospitality interior in off-white and warm grey" },
];

export const placements = {
  hero: { label: "Homepage hero", width: 2400, height: 1350, hint: "Use a wide room view with quiet space on the left for the headline." },
  studio: { label: "Studio feature", width: 1600, height: 2000, hint: "Choose a vertical interior with a clear focal point and layered materials." },
  cover: { label: "Project cover", width: 1600, height: 1200, hint: "Choose a wide view that tells the story of the whole room." },
  gallery: { label: "Project gallery", width: 1800, height: 1200, hint: "Use wide room details, secondary angles or material close-ups." },
};

export const statuses = ["new", "in-progress", "closed"];
