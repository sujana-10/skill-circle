import { useCategoryImage } from "../api/categoryImages";

// One small picture per built-in skill category. Colours come from the .art-* classes in index.css.
const scenes = {
  Music: (
    <>
      <circle className="art-wood" cx="52" cy="66" r="26" />
      <circle className="art-wood" cx="78" cy="50" r="19" />
      <circle className="art-hole" cx="64" cy="58" r="8" />
      <path className="art-neck" d="M84 46L128 18" />
      <path className="art-head" d="M126 19l12-8" />
      <path className="art-string" d="M44 72L128 18" />
      <path className="art-note" d="M140 74V46l22-5v27M140 74a6 5 0 1 1-1-1M162 68a6 5 0 1 1-1-1" />
    </>
  ),
  Technology: (
    <>
      <rect className="art-ink" x="48" y="16" width="104" height="66" rx="6" />
      <rect className="art-paper" x="54" y="22" width="92" height="54" rx="2" />
      <path className="art-note" d="M74 38l-12 11 12 11M126 38l12 11-12 11" />
      <path className="art-hour" d="M108 34L92 64" />
      <path className="art-teal" d="M34 82h132l-8 9H42z" />
    </>
  ),
  "Arts & Crafts": (
    <>
      <path className="art-wood" d="M82 14c36 0 62 18 60 40-1 14-16 12-26 12-14 0-4 24-30 24-32 0-58-16-58-39s22-37 54-37z" />
      <circle className="art-paper" cx="108" cy="72" r="7" />
      <circle className="art-teal" cx="52" cy="46" r="9" />
      <circle className="art-amber" cx="76" cy="31" r="9" />
      <circle className="art-leaf" cx="104" cy="32" r="9" />
      <circle className="art-ink" cx="58" cy="70" r="9" />
      <path className="art-neck" d="M134 82l36-52" />
      <path className="art-teal" d="M166 34c0-14 10-24 20-24 0 12-4 24-14 28z" />
    </>
  ),
  Languages: (
    <>
      <path className="art-teal" d="M34 16h82a8 8 0 0 1 8 8v32a8 8 0 0 1-8 8H62l-18 16V64H34a8 8 0 0 1-8-8V24a8 8 0 0 1 8-8z" />
      <text className="art-word-light" x="75" y="47">Hola</text>
      <path className="art-amber" d="M122 40h46a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8h-4v12l-16-12h-26a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8z" />
      <text className="art-word-dark" x="145" y="69">Hi</text>
    </>
  ),
  Academics: (
    <>
      <rect className="art-teal" x="50" y="70" width="104" height="18" rx="3" />
      <rect className="art-amber" x="60" y="52" width="92" height="18" rx="3" />
      <path className="art-string" d="M64 79h76M72 61h66" />
      <path className="art-ink" d="M106 8l46 18-46 18-46-18z" />
      <path className="art-ink" d="M84 36v12c10 7 34 7 44 0V36l-22 9z" />
      <path className="art-hour" d="M146 29v18" />
    </>
  ),
  Cooking: (
    <>
      <path className="art-note" d="M78 34c-8-8 8-12 0-22M100 32c-8-8 8-12 0-22M122 34c-8-8 8-12 0-22" />
      <path className="art-teal" d="M54 48h92v28a14 14 0 0 1-14 14H68a14 14 0 0 1-14-14z" />
      <path className="art-neck" d="M44 48h112M54 62H40M146 62h14" />
      <circle className="art-amber" cx="100" cy="68" r="10" />
    </>
  ),
  Fitness: (
    <>
      <path className="art-neck" d="M62 52h76" />
      <rect className="art-teal" x="46" y="26" width="18" height="52" rx="5" />
      <rect className="art-teal" x="136" y="26" width="18" height="52" rx="5" />
      <rect className="art-ink" x="30" y="36" width="14" height="32" rx="4" />
      <rect className="art-ink" x="156" y="36" width="14" height="32" rx="4" />
      <path className="art-hour" d="M80 24l-6-10M100 22V10M120 24l6-10" />
    </>
  ),
};

// A new category without an uploaded picture gets the one-hour dial.
const fallback = (
  <>
    <circle className="art-track" cx="100" cy="50" r="34" />
    <path className="art-hour" d="M100 16a34 34 0 0 1 34 34" />
  </>
);

function Drawing({ scene }) {
  return (
    <svg className="category-art" viewBox="0 0 200 100" aria-hidden="true">
      <circle className="art-glow" cx="100" cy="50" r="48" />
      {scene}
    </svg>
  );
}

// A picture uploaded by an admin replaces the built-in drawing
function CategoryArt({ name }) {
  const image = useCategoryImage(name);
  if (image) return <img className="category-art category-photo" src={image} alt="" />;
  return <Drawing scene={scenes[name] ?? fallback} />;
}

export default CategoryArt;
