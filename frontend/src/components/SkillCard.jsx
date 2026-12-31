import CategoryArt from "./CategoryArt";

function SkillCard({ skill, children }) {
  return (
    <article className="skill-card">
      <div className="ticket">
        <div className="ticket-stub">
          <span className="badge">{skill.categoryName}</span>
          <CategoryArt name={skill.categoryName} />
        </div>
        <h3>{skill.title}</h3>
        <p className="muted">by {skill.ownerName}</p>
        {skill.ownerBio && (
          <p className="owner-bio" title={skill.ownerBio}>
            <strong>About {skill.ownerName}:</strong> {skill.ownerBio}
          </p>
        )}
        <p className="rating">
          {skill.reviewCount > 0
            ? `★ ${skill.averageRating} (${skill.reviewCount} review${skill.reviewCount > 1 ? "s" : ""})`
            : "No reviews yet"}
        </p>
        {skill.description && <p>{skill.description}</p>}
        {children && <div className="card-footer">{children}</div>}
      </div>
    </article>
  );
}

export default SkillCard;
