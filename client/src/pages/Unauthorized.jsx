import { Link } from "react-router-dom";

const Unauthorized = () => (
  <div className="page-container center-text">
    <h2>403 - Access Denied</h2>
    <p>You don't have permission to view this page.</p>
    <Link to="/dashboard">Back to Dashboard</Link>
  </div>
);

export default Unauthorized;
