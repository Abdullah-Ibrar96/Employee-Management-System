import SummaryCard from "../dashboard/SummaryCard";

const EmployeeSummaryWidget = ({ data }) => (
  <div className="widget-card">
    <h3>Employee Summary</h3>
    <div className="mini-card-row">
      <SummaryCard label="Total" value={data.total} accent="#2563eb" />
      <SummaryCard label="Active" value={data.active} accent="#16a34a" />
      <SummaryCard label="Inactive" value={data.inactive} accent="#dc2626" />
    </div>
  </div>
);

export default EmployeeSummaryWidget;
