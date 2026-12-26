import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <main className="notfound">
      <h1>404</h1>
      <p>This page does not exist.</p>
      <Link className="btn btn-solid" to="/">Go to the home page</Link>
    </main>
  );
}
