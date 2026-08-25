import SummaryCard from "../dashboard/SummaryCard";

const TeamOverviewWidget = ({ data }) => (
  <div className="widget-card">
    <h3>Team Overview</h3>
    <div className="mini-card-row">
      <SummaryCard label="Team Size" value={data.totalMembers} accent="#2563eb" />
      <SummaryCard label="Active" value={data.active} accent="#16a34a" />
      <SummaryCard label="Inactive" value={data.inactive} accent="#dc2626" />
    </div>
  </div>
);

export default TeamOverviewWidget;
