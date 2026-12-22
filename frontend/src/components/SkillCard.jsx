function SkillCard({ skill, children }) {
  return (
    <div className="skill-card">
      <span className="tag">{skill.categoryName}</span>
      <h3>{skill.title}</h3>
      <p className="muted">by {skill.ownerName}</p>
      {skill.description && <p>{skill.description}</p>}
      {children}
    </div>
  );
}

export default SkillCard;