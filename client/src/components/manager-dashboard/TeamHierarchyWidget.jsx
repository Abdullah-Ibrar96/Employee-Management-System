const TeamHierarchyWidget = ({ hierarchy, isOrganizationOverview }) => (
  <div className="widget-card wide-widget">
    <h3>{isOrganizationOverview ? "Organization Structure" : "Team Hierarchy"}</h3>

    <div className="hierarchy-tree">
      <div className="hierarchy-node hierarchy-manager">
        {hierarchy.manager.name} <span className="role-badge">{hierarchy.manager.role}</span>
      </div>

      {hierarchy.reports.length === 0 ? (
        <p className="muted-text">
          {isOrganizationOverview ? "No employee profiles found." : "No direct reports yet."}
        </p>
      ) : (
        <ul className="hierarchy-reports">
          {hierarchy.reports.map((r) => (
            <li key={r.id} className="hierarchy-node">
              {r.name}
              <span className="hierarchy-meta">{r.designation} · {r.department}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
);

export default TeamHierarchyWidget;
